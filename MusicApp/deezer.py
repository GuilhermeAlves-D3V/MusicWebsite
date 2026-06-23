import requests

def search_artist(query):
    """Search for an artist on Deezer"""
    try:
        response = requests.get(f'https://api.deezer.com/search/artist?q={query}')
        return response.json()
    except Exception as e:
        return {'error': str(e)}

def get_artist_albums(deezer_id):
    """Get all albums for an artist"""
    try:
        response = requests.get(f'https://api.deezer.com/artist/{deezer_id}/albums')
        return response.json()
    except Exception as e:
        return {'error': str(e)}

def get_album_tracks(deezer_id):
    """Get all tracks from an album"""
    try:
        response = requests.get(f'https://api.deezer.com/album/{deezer_id}/tracks')
        return response.json()
    except Exception as e:
        return {'error': str(e)}