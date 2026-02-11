#!/usr/bin/env python3
import requests
import json

# Login
print("🔐 Logging in as admin...")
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

# Test Get All Users
print("📊 Testing GET /api/auth/users")
response = requests.get(
    "http://localhost:5000/api/auth/users",
    headers=headers
)

print(f"Status Code: {response.status_code}")
data = response.json()
print(json.dumps(data, indent=2))

if data.get("success"):
    print(f"\n✅ Success! Found {data['data']['count']} users")
    for user in data['data']['users']:
        print(f"   - {user['firstName']} {user['lastName']} ({user['username']}) - Role: {user['role']}")
else:
    print(f"\n❌ Failed: {data.get('message')}")

print("\n" + "="*80 + "\n")

# Test Create User
print("📝 Testing POST /api/auth/users (Create User)")
new_user_data = {
    "firstName": "Test",
    "lastName": "Manager",
    "username": "testmanager",
    "email": "testmanager@example.com",
    "password": "Test123!",
    "phoneNumber": "+2348012345679",
    "role": "manager"
}

response = requests.post(
    "http://localhost:5000/api/auth/users",
    headers=headers,
    json=new_user_data
)

print(f"Status Code: {response.status_code}")
data = response.json()
print(json.dumps(data, indent=2))

if data.get("success"):
    print(f"\n✅ User created successfully!")
    user = data['data']['user']
    print(f"   Name: {user['firstName']} {user['lastName']}")
    print(f"   Username: {user['username']}")
    print(f"   Role: {user['role']}")
    print(f"   Permissions:")
    for perm, value in user['permissions'].items():
        print(f"      - {perm}: {value}")
else:
    print(f"\n❌ Failed: {data.get('message')}")

print("\n✅ All user management tests completed!")
