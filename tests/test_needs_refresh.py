import os
from pathlib import Path
import subprocess
import tempfile
import unittest

from scripts.needs_refresh import needs_refresh


class CollectionPolicy(unittest.TestCase):
    def git(self, *args):
        return subprocess.check_output(["git", *args], text=True).strip()

    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.addCleanup(os.chdir, os.getcwd())
        os.chdir(temp.name)
        self.git("init", "-q")
        self.git("config", "user.name", "Test")
        self.git("config", "user.email", "test@example.invalid")
        self.base = self.commit("README.md")

    def commit(self, filename):
        path = Path(filename)
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text("fixture")
        self.git("add", ".")
        self.git("commit", "-qm", "fixture")
        return self.git("rev-parse", "HEAD")

    def push(self, before):
        return needs_refresh("push", "refs/heads/main", before)

    def test_source_changes_across_push(self):
        before = self.base
        for name in ("collectors/new.py", "config/new.json", "scripts/refresh.py",
                     "scripts/needs_refresh.py", ".github/workflows/pages.yml"):
            after = self.commit(name)
            self.assertTrue(self.push(before), name)
            before = after
        self.commit("web/index.html")
        self.commit("data/oecd.json")
        self.assertFalse(self.push(before))
        self.assertTrue(self.push(self.base))

    def test_events(self):
        self.assertTrue(needs_refresh("schedule", "refs/heads/main", ""))
        self.assertTrue(needs_refresh("workflow_dispatch", "refs/heads/main", ""))
        self.assertFalse(needs_refresh("pull_request", "refs/pull/1/merge", ""))
        self.assertFalse(needs_refresh("push", "refs/heads/test", self.base))
        self.assertTrue(self.push("0" * 40))
        self.assertTrue(self.push("f" * 40))
        with self.assertRaises(ValueError):
            self.push("")
