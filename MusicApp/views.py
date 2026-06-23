from rest_framework.response import Response
from rest_framework.decorators import api_view, parser_classes
from rest_framework.parsers import MultiPartParser
from rest_framework import status
from django.contrib.auth.models import User
from django.contrib.auth import authenticate, logout
from .serializers import *
from .deezer import search_artist, get_artist_albums, get_album_tracks
from .models import Perfil, Comentario, Avaliacao, Like
from rest_framework.authtoken.models import Token


@api_view(['POST'])
def signup(request):
    """POST: Create new user account"""
    username = request.data.get('username')
    email = request.data.get('email')
    password = request.data.get('password')

    if not username or not password:
        return Response({'error': 'Username and password required'}, status=status.HTTP_400_BAD_REQUEST)

    if User.objects.filter(username=username).exists():
        return Response({'error': 'Username already exists'}, status=status.HTTP_400_BAD_REQUEST)

    user = User.objects.create_user(username=username, email=email, password=password)
    return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)


@api_view(['POST'])
def login_view(request):
    """POST: Login user and return auth token"""
    username = request.data.get('username')
    password = request.data.get('password')

    user = authenticate(username=username, password=password)
    if user is not None:
        token, created = Token.objects.get_or_create(user=user)
        return Response({
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'is_staff': user.is_staff,
            'token': token.key
        })
    return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)


@api_view(['GET'])
def get_user(request):
    """GET: Get current authenticated user"""
    if request.user.is_authenticated:
        return Response(UserSerializer(request.user).data)
    return Response({'error': 'Not authenticated'}, status=status.HTTP_401_UNAUTHORIZED)


@api_view(['POST'])
def logout_view(request):
    """POST: Logout user - delete token"""
    if request.user.is_authenticated:
        try:
            request.user.auth_token.delete()
        except:
            pass
    logout(request)
    return Response(status=status.HTTP_204_NO_CONTENT)


# =====  PERFIL ENDPOINTS =====

@api_view(['GET'])
def perfis_list(request):
    perfis = Perfil.objects.select_related('user').prefetch_related(
        'fav_artists',
        'albuns_preferidos',
        'musicas_preferidas'
    )

    serializer = PerfurSerializer(perfis, many=True)
    return Response(serializer.data)

@api_view(['GET'])
def user_profile(request, user_id):
    """GET: Get user's profile with their comments, ratings, and favorites"""
    try:
        user = User.objects.get(pk=user_id)
    except User.DoesNotExist:
        return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)

    try:
        perfil = Perfil.objects.get(user=user)
    except Perfil.DoesNotExist:
        perfil = None

    # Get user's comments
    comentarios = Comentario.objects.filter(user=user).select_related('artigo').order_by('-data_criacao')

    # Get user's ratings
    avaliacoes = Avaliacao.objects.filter(user=user).select_related('album', 'musica').order_by('-data_criacao')

    return Response({
        'user': UserSerializer(user).data,
        'perfil': PerfurSerializer(perfil).data if perfil else None,
        'comentarios': ComentarioSerializer(comentarios, many=True).data,
        'avaliacoes': AvaliacaoSerializer(avaliacoes, many=True, context={'request': request}).data,
    })

# ===== ARTISTS ENDPOINTS =====

@api_view(['GET', 'POST'])
def artists(request):
    if request.method == 'GET':
        serializer = ArtistSerializer(Artist.objects.all(), many=True)
        return Response(serializer.data)

    if request.method == 'POST':
        if not request.user.is_authenticated or not request.user.is_staff:
            return Response({'error': 'Staff only'}, status=status.HTTP_403_FORBIDDEN)
        serializer = ArtistSerializer(data=request.data)
        if serializer.is_valid():
            artist = serializer.save()
            return Response(ArtistSerializer(artist).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'DELETE'])
def artist_detail(request, artist_id):
    """GET: Get artist details | PUT/DELETE: Staff only"""
    try:
        artist = Artist.objects.get(pk=artist_id)
    except Artist.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        serializer = ArtistSerializer(artist)
        return Response(serializer.data)

    if not request.user.is_authenticated or not request.user.is_staff:
        return Response({'error': 'Staff only'}, status=status.HTTP_403_FORBIDDEN)

    elif request.method == 'PUT':
        serializer = ArtistSerializer(artist, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    elif request.method == 'DELETE':
        artist.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# ===== GENRES ENDPOINTS =====

@api_view(['GET', 'POST'])
def genres(request):
    if request.method == 'GET':
        genres = Genre.objects.all()
        serializer = GenreSerializer(genres, many=True)
        return Response(serializer.data)

    if request.method == 'POST':
        if not request.user.is_authenticated or not request.user.is_staff:
            return Response({'error': 'Staff only'}, status=status.HTTP_403_FORBIDDEN)
        serializer = GenreSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'DELETE'])
def genre_detail(request, genre_id):
    try:
        genre = Genre.objects.get(pk=genre_id)
    except Genre.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        return Response(GenreSerializer(genre).data)

    if not request.user.is_authenticated or not request.user.is_staff:
        return Response({'error': 'Staff only'}, status=status.HTTP_403_FORBIDDEN)

    elif request.method == 'PUT':
        serializer = GenreSerializer(genre, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    elif request.method == 'DELETE':
        genre.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# ===== ALBUMS ENDPOINTS =====

@api_view(['GET', 'POST'])
def albums_list(request):
    if request.method == 'GET':
        serializer = AlbumSerializer(Album.objects.all(), many=True)
        return Response(serializer.data)

    if request.method == 'POST':
        if not request.user.is_authenticated or not request.user.is_staff:
            return Response({'error': 'Staff only'}, status=status.HTTP_403_FORBIDDEN)
        serializer = AlbumSerializer(data=request.data)
        if serializer.is_valid():
            album = serializer.save()
            return Response(AlbumSerializer(album).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'DELETE'])
def album_detail(request, album_id):
    try:
        album = Album.objects.get(pk=album_id)
    except Album.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        return Response(AlbumSerializer(album).data)

    if not request.user.is_authenticated or not request.user.is_staff:
        return Response({'error': 'Staff only'}, status=status.HTTP_403_FORBIDDEN)

    elif request.method == 'PUT':
        serializer = AlbumSerializer(album, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    elif request.method == 'DELETE':
        album.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(['GET', 'POST'])
def albums(request, artist_id):
    try:
        artist = Artist.objects.get(pk=artist_id)
    except Artist.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        serializer = AlbumSerializer(Album.objects.filter(artist=artist), many=True)
        return Response(serializer.data)

    if request.method == 'POST':
        if not request.user.is_authenticated or not request.user.is_staff:
            return Response({'error': 'Staff only'}, status=status.HTTP_403_FORBIDDEN)
        serializer = AlbumSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ===== MUSIC/TRACKS ENDPOINTS =====

@api_view(['GET', 'POST'])
def music(request, album_id=None):
    if request.method == 'GET':
        if album_id:
            try:
                album = Album.objects.get(pk=album_id)
                songs = Music.objects.filter(album=album)
            except Album.DoesNotExist:
                return Response(status=status.HTTP_404_NOT_FOUND)
        else:
            songs = Music.objects.all()
        serializer = MusicSerializer(songs, many=True)
        return Response(serializer.data)

    if request.method == 'POST':
        if not request.user.is_authenticated or not request.user.is_staff:
            return Response({'error': 'Staff only'}, status=status.HTTP_403_FORBIDDEN)
        serializer = MusicSerializer(data=request.data)
        if serializer.is_valid():
            music = serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'DELETE'])
def music_detail(request, music_id):
    try:
        track = Music.objects.get(pk=music_id)
    except Music.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        return Response(MusicSerializer(track).data)

    if not request.user.is_authenticated or not request.user.is_staff:
        return Response({'error': 'Staff only'}, status=status.HTTP_403_FORBIDDEN)

    elif request.method == 'PUT':
        serializer = MusicSerializer(track, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    elif request.method == 'DELETE':
        track.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(['GET'])
def music_preview(request, music_id):
    """GET: Get fresh preview URL for a track"""
    try:
        music = Music.objects.get(pk=music_id)
    except Music.DoesNotExist:
        return Response({'error': 'Music not found'}, status=status.HTTP_404_NOT_FOUND)

    if not music.deezer_track_id:
        return Response({'error': 'No deezer_track_id'}, status=status.HTTP_400_BAD_REQUEST)

    import requests
    url = f"https://api.deezer.com/track/{music.deezer_track_id}"
    try:
        res = requests.get(url)
        data = res.json()
        preview = data.get('preview')
        if preview:
            return Response({'preview_url': preview})
        return Response({'error': 'No preview available'}, status=status.HTTP_404_NOT_FOUND)
    except:
        return Response({'error': 'Failed to fetch preview'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

# ===== CONCERTO ENDPOINTS =====

@api_view(['GET', 'POST'])
def concertos(request):
    if request.method == 'GET':
        return Response(ConsertoSerializer(Concerto.objects.all(), many=True).data)

    if request.method == 'POST':
        if not request.user.is_authenticated or not request.user.is_staff:
            return Response({'error': 'Staff only'}, status=status.HTTP_403_FORBIDDEN)
        serializer = ConsertoSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'DELETE'])
def concerto_detail(request, concerto_id):
    try:
        concerto = Concerto.objects.get(pk=concerto_id)
    except Concerto.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        return Response(ConsertoDetailSerializer(concerto).data)

    if not request.user.is_authenticated or not request.user.is_staff:
        return Response({'error': 'Staff only'}, status=status.HTTP_403_FORBIDDEN)

    elif request.method == 'PUT':
        serializer = ConsertoSerializer(concerto, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    elif request.method == 'DELETE':
        concerto.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(['GET'])
def concertos_artista(request, artist_id):
    try:
        artist = Artist.objects.get(pk=artist_id)
    except Artist.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    concertos_list = Concerto.objects.filter(artista=artist)
    return Response(ConsertoDetailSerializer(concertos_list, many=True).data)


# ===== ARTIGO ENDPOINTS =====

@api_view(['GET', 'POST'])
def artigos(request):
    if request.method == 'GET':
        return Response(ArtigoSerializer(Artigo.objects.all(), many=True).data)

    if request.method == 'POST':
        if not request.user.is_authenticated or not request.user.is_staff:
            return Response({'error': 'Staff only'}, status=status.HTTP_403_FORBIDDEN)
        serializer = ArtigoSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'DELETE'])
def artigo_detail(request, artigo_id):
    try:
        artigo = Artigo.objects.get(pk=artigo_id)
    except Artigo.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        return Response(ArtigoSerializer(artigo).data)

    if not request.user.is_authenticated or not request.user.is_staff:
        return Response({'error': 'Staff only'}, status=status.HTTP_403_FORBIDDEN)

    elif request.method == 'PUT':
        serializer = ArtigoSerializer(artigo, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    elif request.method == 'DELETE':
        artigo.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# ===== DEEZER API ENDPOINTS =====

@api_view(['GET'])
def deezer_search(request):
    query = request.query_params.get('q', '')
    if not query:
        return Response({'error': 'query parameter required'}, status=status.HTTP_400_BAD_REQUEST)
    return Response(search_artist(query))


@api_view(['GET'])
def deezer_artist_albums(request, deezer_id):
    return Response(get_artist_albums(deezer_id))


@api_view(['GET'])
def deezer_artist_tracks(request, album_id):
    return Response(get_album_tracks(album_id))


# ===== PERFIL ENDPOINTS =====

@api_view(['GET', 'PUT'])
@parser_classes([MultiPartParser])
def perfil_detail(request):
    """GET: Get current user's perfil | PUT: Update current user's perfil"""
    if not request.user.is_authenticated:
        return Response({'error': 'Not authenticated'}, status=status.HTTP_401_UNAUTHORIZED)

    try:
        perfil = Perfil.objects.get(user=request.user)
    except Perfil.DoesNotExist:
        perfil = Perfil.objects.create(user=request.user)

    if request.method == 'GET':
        return Response(PerfurSerializer(perfil).data)

    elif request.method == 'PUT':
        serializer = PerfurSerializer(perfil, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
def add_favorite_artist(request, artist_id):
    if not request.user.is_authenticated:
        return Response({'error': 'Not authenticated'}, status=status.HTTP_401_UNAUTHORIZED)
    try:
        perfil, _ = Perfil.objects.get_or_create(user=request.user)
        artist = Artist.objects.get(pk=artist_id)
        perfil.fav_artists.add(artist)
        return Response(PerfurSerializer(perfil).data)
    except Artist.DoesNotExist:
        return Response({'error': 'Artist not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
def remove_favorite_artist(request, artist_id):
    if not request.user.is_authenticated:
        return Response({'error': 'Not authenticated'}, status=status.HTTP_401_UNAUTHORIZED)
    try:
        perfil = Perfil.objects.get(user=request.user)
        artist = Artist.objects.get(pk=artist_id)
        perfil.fav_artists.remove(artist)
        return Response(PerfurSerializer(perfil).data)
    except (Perfil.DoesNotExist, Artist.DoesNotExist):
        return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
def add_favorite_album(request, album_id):
    if not request.user.is_authenticated:
        return Response({'error': 'Not authenticated'}, status=status.HTTP_401_UNAUTHORIZED)
    try:
        perfil, _ = Perfil.objects.get_or_create(user=request.user)
        album = Album.objects.get(pk=album_id)
        perfil.albuns_preferidos.add(album)
        return Response(PerfurSerializer(perfil).data)
    except Album.DoesNotExist:
        return Response({'error': 'Album not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
def remove_favorite_album(request, album_id):
    if not request.user.is_authenticated:
        return Response({'error': 'Not authenticated'}, status=status.HTTP_401_UNAUTHORIZED)
    try:
        perfil = Perfil.objects.get(user=request.user)
        album = Album.objects.get(pk=album_id)
        perfil.albuns_preferidos.remove(album)
        return Response(PerfurSerializer(perfil).data)
    except (Perfil.DoesNotExist, Album.DoesNotExist):
        return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
def add_favorite_music(request, music_id):
    if not request.user.is_authenticated:
        return Response({'error': 'Not authenticated'}, status=status.HTTP_401_UNAUTHORIZED)
    try:
        perfil, _ = Perfil.objects.get_or_create(user=request.user)
        music = Music.objects.get(pk=music_id)
        perfil.musicas_preferidas.add(music)
        return Response(PerfurSerializer(perfil).data)
    except Music.DoesNotExist:
        return Response({'error': 'Music not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
def remove_favorite_music(request, music_id):
    if not request.user.is_authenticated:
        return Response({'error': 'Not authenticated'}, status=status.HTTP_401_UNAUTHORIZED)
    try:
        perfil = Perfil.objects.get(user=request.user)
        music = Music.objects.get(pk=music_id)
        perfil.musicas_preferidas.remove(music)
        return Response(PerfurSerializer(perfil).data)
    except (Perfil.DoesNotExist, Music.DoesNotExist):
        return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)


# ===== COMENT ENDPOINTS =====

@api_view(['GET', 'POST'])
def comentarios(request, artigo_id):
    """GET: List comments for article | POST: Create comment (auth required)"""
    try:
        artigo = Artigo.objects.get(pk=artigo_id)
    except Artigo.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        comentarios = Comentario.objects.filter(artigo=artigo).order_by('-data_criacao')
        serializer = ComentarioSerializer(comentarios, many=True)
        return Response(serializer.data)

    if request.method == 'POST':
        if not request.user.is_authenticated:
            return Response({'error': 'Login required'}, status=status.HTTP_401_UNAUTHORIZED)
        serializer = ComentarioSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(user=request.user, artigo=artigo)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['DELETE'])
def comentario_detail(request, comentario_id):
    """DELETE: Delete comment (owner or staff only)"""
    try:
        comentario = Comentario.objects.get(pk=comentario_id)
    except Comentario.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    if not request.user.is_authenticated:
        return Response({'error': 'Login required'}, status=status.HTTP_401_UNAUTHORIZED)
    if comentario.user != request.user and not request.user.is_staff:
        return Response({'error': 'Not allowed'}, status=status.HTTP_403_FORBIDDEN)

    comentario.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(['GET'])
def comentarios_list(request):
    """GET: List all comments (staff only)"""
    if not request.user.is_staff:
        return Response({'error': 'Staff only'}, status=status.HTTP_403_FORBIDDEN)

    comentarios = Comentario.objects.all().select_related('user', 'artigo').order_by('-data_criacao')
    serializer = ComentarioSerializer(comentarios, many=True)
    return Response(serializer.data)

# ===== AVALIACAO ENDPOINTS =====

@api_view(['GET', 'POST'])
def avaliacoes_album(request, album_id):
    """GET: List reviews for album | POST: Create review (auth required)"""
    try:
        album = Album.objects.get(pk=album_id)
    except Album.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        avaliacoes = Avaliacao.objects.filter(album=album).order_by('-data_criacao')
        serializer = AvaliacaoSerializer(avaliacoes, many=True, context={'request': request})
        return Response(serializer.data)

    if request.method == 'POST':
        if not request.user.is_authenticated:
            return Response({'error': 'Login required'}, status=status.HTTP_401_UNAUTHORIZED)
        if Avaliacao.objects.filter(user=request.user, album=album).exists():
            return Response({'error': 'Já avaliaste este álbum'}, status=status.HTTP_400_BAD_REQUEST)
        serializer = AvaliacaoSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            serializer.save(user=request.user, album=album)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['DELETE'])
def avaliacao_detail(request, avaliacao_id):
    """DELETE: Delete review (owner or staff only)"""
    try:
        avaliacao = Avaliacao.objects.get(pk=avaliacao_id)
    except Avaliacao.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    if not request.user.is_authenticated:
        return Response({'error': 'Login required'}, status=status.HTTP_401_UNAUTHORIZED)
    if avaliacao.user != request.user and not request.user.is_staff:
        return Response({'error': 'Not allowed'}, status=status.HTTP_403_FORBIDDEN)

    avaliacao.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


# ===== LIKE ENDPOINTS =====

@api_view(['POST'])
def toggle_like(request, avaliacao_id):
    """POST: Toggle like on a review (auth required)"""
    if not request.user.is_authenticated:
        return Response({'error': 'Login required'}, status=status.HTTP_401_UNAUTHORIZED)

    try:
        avaliacao = Avaliacao.objects.get(pk=avaliacao_id)
    except Avaliacao.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    like, created = Like.objects.get_or_create(user=request.user, avaliacao=avaliacao)
    if not created:
        like.delete()
        return Response({'liked': False, 'total': Like.objects.filter(avaliacao=avaliacao).count()})

    return Response({'liked': True, 'total': Like.objects.filter(avaliacao=avaliacao).count()})


@api_view(['GET', 'POST'])
def avaliacoes_musica(request, music_id):
    """GET: List reviews for music | POST: Create review (auth required)"""
    try:
        musica = Music.objects.get(pk=music_id)
    except Music.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        avaliacoes = Avaliacao.objects.filter(musica=musica).order_by('-data_criacao')
        serializer = AvaliacaoSerializer(avaliacoes, many=True, context={'request': request})
        return Response(serializer.data)

    if request.method == 'POST':
        if not request.user.is_authenticated:
            return Response({'error': 'Login required'}, status=status.HTTP_401_UNAUTHORIZED)
        if Avaliacao.objects.filter(user=request.user, musica=musica).exists():
            return Response({'error': 'Já avaliaste esta música'}, status=status.HTTP_400_BAD_REQUEST)
        serializer = AvaliacaoSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            serializer.save(user=request.user, musica=musica)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
def avaliacoes_list(request):
    """GET: List all reviews (staff only)"""
    if not request.user.is_staff:
        return Response({'error': 'Staff only'}, status=status.HTTP_403_FORBIDDEN)

    avaliacoes = Avaliacao.objects.all().select_related('user').order_by('-data_criacao')
    serializer = AvaliacaoSerializer(avaliacoes, many=True, context={'request': request})
    return Response(serializer.data)

@api_view(['GET'])
def search(request):
    query = request.GET.get('q', '').strip()
    if not query:
        return Response({'artists': [], 'albums': [], 'music': []})

    artists = Artist.objects.filter(name__icontains=query)[:5]
    albums = Album.objects.filter(title__icontains=query)[:5]
    music = Music.objects.filter(title__icontains=query)[:5]

    return Response({
        'artists': ArtistSerializer(artists, many=True).data,
        'albums': AlbumSerializer(albums, many=True).data,
        'music': MusicSerializer(music, many=True).data,
    })
