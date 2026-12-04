"""Decide whether this build should check the publishers or use saved data."""
import os
import re
import subprocess

INPUTS = ("collectors/", "config/", "scripts/refresh.py", "scripts/needs_refresh.py",
          ".github/workflows/pages.yml")


def needs_refresh(event, ref, before):
    if event in ("schedule", "workflow_dispatch"):
        return True
    if event != "push" or ref != "refs/heads/main":
        return False
    if not re.fullmatch("[0-9a-f]{40}", before):
        raise ValueError("Missing or invalid push base")
    # A new branch or history replacement can lack the previous commit.
    if before == "0" * 40 or subprocess.run(
            ["git", "cat-file", "-e", before + "^{commit}"], stderr=subprocess.DEVNULL).returncode:
        print("Previous revision unavailable. Checking all sources.")
        return True
    diff = subprocess.run(["git", "diff", "--quiet", before, "HEAD", "--", *INPUTS])
    if diff.returncode == 1:
        return True
    diff.check_returncode()
    return False


if __name__ == "__main__":
    refresh = needs_refresh(os.environ["GITHUB_EVENT_NAME"], os.environ["GITHUB_REF"],
                            os.environ.get("BEFORE", ""))
    print("Check all four sources" if refresh else "Build from saved editions")
    with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as out:
        print("refresh=" + str(refresh).lower(), file=out)
