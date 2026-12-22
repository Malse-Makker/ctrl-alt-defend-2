#!/bin/sh
# The data folder on the server is made by Docker and belongs to root. Hand it to the relay's own
# user, then run as that user.
set -e
chown relay:relay /data
exec su-exec relay "$@"
