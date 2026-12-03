import json
import tempfile
import threading
import unittest
from http.server import ThreadingHTTPServer
from urllib.error import HTTPError
from urllib.request import Request, urlopen
from pathlib import Path

import server


class WellnessApiTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp_dir = tempfile.TemporaryDirectory()
        cls.original_db_path = server.DB_PATH
        server.DB_PATH = Path(cls.temp_dir.name) / "test.sqlite3"
        server.initialize_db()
        cls.httpd = ThreadingHTTPServer(("127.0.0.1", 0), server.Handler)
        cls.thread = threading.Thread(target=cls.httpd.serve_forever, daemon=True)
        cls.thread.start()
        cls.base_url = f"http://127.0.0.1:{cls.httpd.server_port}"

    @classmethod
    def tearDownClass(cls):
        cls.httpd.shutdown()
        cls.httpd.server_close()
        cls.thread.join(timeout=3)
        server.DB_PATH = cls.original_db_path
        cls.temp_dir.cleanup()

    def setUp(self):
        with server.connect_db() as db:
            db.execute("DELETE FROM reminders")
            db.execute(
                """UPDATE worker_state SET shift_started_at = NULL, order_count = 0,
                   meal_interval_minutes = 240, meal_timer_started_at = NULL,
                   next_meal_at = NULL, meal_reminded_at = NULL WHERE id = 1"""
            )

    def request_json(self, path, body=None):
        data = None if body is None else json.dumps(body).encode()
        request = Request(
            self.base_url + path,
            data=data,
            headers={} if data is None else {"Content-Type": "application/json"},
        )
        try:
            response = urlopen(request, timeout=3)
        except HTTPError as error:
            response = error
        with response:
            return response.status, json.loads(response.read())

    def test_orders_trigger_water_reminder_each_five_orders(self):
        status, _ = self.request_json("/api/order", {})
        self.assertEqual(status, 409)

        status, started = self.request_json("/api/shift/start", {})
        self.assertEqual(status, 200)
        self.assertTrue(started["active"])

        for expected_count in range(1, 5):
            status, state = self.request_json("/api/order", {})
            self.assertEqual(status, 200)
            self.assertEqual(state["order_count"], expected_count)
            self.assertEqual(state["alerts"], [])

        status, fifth_order = self.request_json("/api/order", {})
        self.assertEqual(status, 200)
        self.assertEqual(fifth_order["order_count"], 5)
        self.assertEqual([alert["kind"] for alert in fifth_order["alerts"]], ["water"])

        _, sixth_order = self.request_json("/api/order", {})
        self.assertEqual(sixth_order["alerts"], [])

    def test_meal_reminder_fires_once_and_break_restarts_timer(self):
        self.request_json("/api/settings", {"meal_interval_minutes": 180})
        self.request_json("/api/shift/start", {})
        with server.connect_db() as db:
            db.execute(
                "UPDATE worker_state SET next_meal_at = ? WHERE id = 1",
                ("2000-01-01T00:00:00+00:00",),
            )

        _, due_state = self.request_json("/api/state")
        self.assertTrue(due_state["meal_reminded"])
        self.assertEqual([alert["kind"] for alert in due_state["alerts"]], ["meal"])

        _, repeated_state = self.request_json("/api/state")
        self.assertEqual(repeated_state["alerts"], [])

        _, after_break = self.request_json("/api/meal-break", {})
        self.assertFalse(after_break["meal_reminded"])
        self.assertEqual(after_break["alerts"], [])
        self.assertGreater(
            server.datetime.fromisoformat(after_break["next_meal_at"]).timestamp(),
            server.now_utc().timestamp(),
        )

    def test_meal_interval_rejects_unsupported_values(self):
        status, result = self.request_json("/api/settings", {"meal_interval_minutes": 60})
        self.assertEqual(status, 400)
        self.assertIn("3, 4, or 5 hours", result["error"])


if __name__ == "__main__":
    unittest.main()
