import requests
import time

def test():
    req = requests.post("http://localhost:8000/chat", json={"message": "tell me a 5 sentence short story"}, stream=True)
    start = time.time()
    for chunk in req.iter_content(chunk_size=1, decode_unicode=True):
        if chunk:
            print(f"{time.time() - start:.2f}: {chunk}")

test()
