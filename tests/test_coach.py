"""Smoke tests for api/coach.py. Run: python3 -m unittest discover tests"""
import os
import sys
import unittest
from datetime import datetime

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "api"))
import coach  # noqa: E402

NOW = datetime(2026, 12, 18, 7, 0)
BODY = {"kind": "plan", "destination": "Office", "arrival": "09:30",
        "travelMin": 40, "bufferMin": 10, "mode": "train", "note": ""}


class CoachTest(unittest.TestCase):
    def test_leave_by_math(self):
        plan = coach.parse_plan(BODY, NOW)
        self.assertEqual(plan["leave_by"], datetime(2026, 12, 18, 8, 40))
        self.assertEqual(plan["get_ready"], datetime(2026, 12, 18, 8, 25))

    def test_demo_plan_is_labelled(self):
        result = coach.demo_result(BODY, NOW)
        self.assertEqual(result["source"], "demo")
        self.assertIn("8:40 AM", result["message"])
        self.assertIn("Office", result["message"])
        self.assertTrue(result["tips"])

    def test_running_late_and_checklist_kinds(self):
        late = coach.demo_result({**BODY, "kind": "runninglate"}, NOW)
        self.assertIn("Sorry for the delay", late["message"])
        pack = coach.demo_result({**BODY, "kind": "checklist", "mode": "bike"}, NOW)
        self.assertIn("helmet", pack["message"])

    def test_bad_input_falls_back_safely(self):
        plan = coach.parse_plan({"arrival": "nope", "travelMin": "x", "mode": "rocket"}, NOW)
        self.assertEqual(plan["mode"], "train")
        self.assertEqual(plan["travel"], 30)
        self.assertGreater(plan["arrival"], NOW)

    def test_note_is_appended(self):
        result = coach.demo_result({**BODY, "note": "Gate B today."}, NOW)
        self.assertTrue(result["message"].endswith("Gate B today."))


if __name__ == "__main__":
    unittest.main()
