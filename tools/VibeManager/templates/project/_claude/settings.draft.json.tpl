{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Write|Edit|MultiEdit",
        "hooks": [
          { "type": "command", "command": "python {{repoRootFwd}}/.claude/hooks/check-vm-doc-style.py" }
        ]
      }
    ]
  }
}
