import sys
import json
import struct
import subprocess


# =========================
# SEND MESSAGE TO CHROME
# =========================

def send_message(message):
    encoded = json.dumps(message).encode("utf-8")

    sys.stdout.buffer.write(
        struct.pack("<I", len(encoded))
    )

    sys.stdout.buffer.write(encoded)
    sys.stdout.buffer.flush()


# =========================
# READ MESSAGE FROM CHROME
# =========================

def read_message():
    raw_length = sys.stdin.buffer.read(4)

    if not raw_length:
        return None

    message_length = struct.unpack(
        "<I",
        raw_length
    )[0]

    message = sys.stdin.buffer.read(
        message_length
    )

    return json.loads(
        message.decode("utf-8")
    )


# =========================
# GET MAC ADDRESS
# =========================

def get_mac_address():
    try:
        result = subprocess.run(
            [
                r"C:\Windows\System32\getmac.exe",
                "/fo",
                "csv",
                "/nh"
            ],
            capture_output=True,
            text=True,
            timeout=5
        )

        for line in result.stdout.splitlines():

            line = line.strip()

            if not line:
                continue

            # Example:
            # "A8-7E-EA-A5-91-73","\\Device\\Tcpip_{...}"

            parts = line.split(",")

            if not parts:
                continue

            mac = parts[0].strip().strip('"')

            # Validate MAC format
            if (
                len(mac) == 17
                and mac.count("-") == 5
            ):
                return mac

        return None

    except Exception as error:
        print(
            f"MAC detection error: {error}",
            file=sys.stderr
        )

        return None


# =========================
# NATIVE MESSAGING LOOP
# =========================

while True:

    request = read_message()

    if request is None:
        break

    # =========================
    # DEVICE ID REQUEST
    # =========================

    if request.get("type") == "GET_DEVICE_ID":

        mac = get_mac_address()

        if mac:

            send_message({
                "success": True,
                "mac_address": mac
            })

        else:

            send_message({
                "success": False,
                "error": "Could not determine MAC address"
            })

    # =========================
    # UNKNOWN REQUEST
    # =========================

    else:

        send_message({
            "success": False,
            "error": "Unknown request"
        })