import requests

def test():
    req = requests.post("http://localhost:8000/chat", json={"message": "tell me a 5 sentence short story"}, stream=True)
    for chunk in req.iter_content(chunk_size=1, decode_unicode=True):
        if chunk:
            print(chunk, end='', flush=True)

test()
