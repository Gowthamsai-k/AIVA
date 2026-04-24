import requests

url = "https://aiva-platform.onrender.com//v1/search"
params = {"q": "Mumbai", "limit": 5}
headers = {"x-api-key": "2cdfa237-46a7-4769-b570-0f1fd504e775"}

response = requests.get(url, params=params, headers=headers)
print(response.json())