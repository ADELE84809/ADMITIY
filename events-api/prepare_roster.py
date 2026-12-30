"""Pack only registration email fingerprints for the private VibeX API.

Usage: python prepare_roster.py /path/to/unstop.csv > /private/path/roster.txt
Treat the output as a secret. Never commit it or include it in a frontend build.
"""
import base64
import csv
import hmac
import re
import secrets
import sys

EXPECTED = 1524


def pack(path):
    with open(path, encoding='utf-8-sig', newline='') as source:
        rows = csv.DictReader(source)
        field = "Candidate's Email"
        if (rows.fieldnames or []).count(field) != 1:
            raise ValueError('Expected the Unstop candidate email column.')
        emails = [(row[field] or '').strip().lower() for row in rows]
    if len(emails) != EXPECTED or len(set(emails)) != EXPECTED:
        raise ValueError('Unexpected roster size or duplicate email.')
    if any(not v.isascii() or not re.fullmatch(r'[^\s@]+@[^\s@]+\.[^\s@]+', v) for v in emails):
        raise ValueError('Invalid address in registration export.')
    key = secrets.token_bytes(32)
    tags = sorted(hmac.digest(key, b'vibex26-registration:' + v.encode(), 'sha256')[:16] for v in emails)
    if len(set(tags)) != EXPECTED:
        raise ValueError('Registration key count mismatch.')
    return base64.b64encode(key + b''.join(tags)).decode('ascii')


if __name__ == '__main__':
    if sys.stdout.isatty():
        sys.exit('Use a private output stream for the sensitive roster value.')
    print(pack(sys.argv[1]))
