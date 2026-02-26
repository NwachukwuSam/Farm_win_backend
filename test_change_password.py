#!/usr/bin/env python3
import requests
import json

# Login
print("🔐 Logging in...")
login_response = requests.post(
    "http://localhost:5000/api/auth/login",
    json={"username": "Soggy", "password": "Ibra@1675"}
)
login_data = login_response.json()

if not login_data.get("success"):
    print("❌ Login failed:", login_data.get("message"))
    exit(1)

token = login_data["data"]["token"]
print("✅ Login successful!\n")

headers = {
    "Authorization": f"Bearer {token}",
    "Content-Type": "application/json"
}

# Test change password
print("🔑 Testing change password API...")
change_password_response = requests.post(
    "http://localhost:5000/api/auth/change-password",
    headers=headers,
    json={
        "currentPassword": "Ibra@1675",
        "newPassword": "NewPass@2026"
    }
)
change_password_data = change_password_response.json()

if change_password_data.get("success"):
    print("✅ Password changed successfully!")
else:
    print(f"❌ Change password failed: {change_password_data.get('message')}")

print("Test completed.")
