# Isolated PadClair visual verification

Candidate: `7a2f86cedb6ff124aeb6610c32c7c1467d6341a6`.
Archive SHA-256: `55ea5c5d6cb3f89a85a7e04f4f994c36a5028b9dcb1da1084f2ed1030fa7cffd`.

This branch is solely for offline browser QA. It neither deploys nor changes the default branch. The browser runs on the loopback static server with all external requests blocked, with `audience_test=1`. The pipeline collects measurements and screenshots only.