#!/bin/sh

install -m 700 -d ~/.ssh
printf '%s\n' "$SSH_PRIVATE_KEY" > ~/.ssh/id_ed25519
chmod 600 ~/.ssh/id_ed25519

# eval "$(ssh-agent -s)"
# ssh-add ~/.ssh/id_ed25519

ssh-keyscan -H github.com >> ~/.ssh/known_hosts

exec "$@"
