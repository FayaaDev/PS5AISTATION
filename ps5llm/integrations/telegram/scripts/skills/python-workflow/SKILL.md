---
name: python-workflow
description: Write, run, and verify a small Python script in the offline Telegram workspace.
---

1. Read the relevant inputs before deciding how to parse them.
2. Write the script as a workspace file. Prefer the Python standard library; packages cannot be fetched from Bash.
3. Run it on a small sample using Bash. Check the exit code and inspect the actual output.
4. For file conversions, write a new output file and preserve the input.
5. If the owner asks for the result as a file, use `send_workspace_file`.
