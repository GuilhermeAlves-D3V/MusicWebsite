from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Genre, Artist, Album, Music, Concerto, Artigo, Perfil, Comentario, Avaliacao, Like


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'is_staff')


class GenreSerializer(serializers.ModelSerializer):
    class Meta:
        model = Genre
        fields = ('id', 'name', 'description')


class ArtistSerializer(serializers.ModelSerializer):
    genre = GenreSerializer(many=True, read_only=True)

    class Meta:
        model = Artist
        fields = ('id', 'name', 'biography', 'photo_url', 'genre', 'deezer_id')


class AlbumSerializer(serializers.ModelSerializer):
    artist = serializers.PrimaryKeyRelatedField(queryset=Artist.objects.all())

    class Meta:
        model = Album
        fields = ('id', 'title', 'artist', 'release_date', 'cover_url', 'deezer_id')


class AlbumDetailSerializer(serializers.ModelSerializer):
    artist = ArtistSerializer(read_only=True)

    class Meta:
        model = Album
        fields = ('id', 'title', 'artist', 'release_date', 'cover_url', 'deezer_id')


class MusicSerializer(serializers.ModelSerializer):
    artist = serializers.PrimaryKeyRelatedField(queryset=Artist.objects.all())
    album = serializers.PrimaryKeyRelatedField(queryset=Album.objects.all())

    class Meta:
        model = Music
        fields = ('id', 'title', 'artist', 'album', 'deezer_track_id', 'duration', 'deezer_id')


class MusicDetailSerializer(serializers.ModelSerializer):
    artist = ArtistSerializer(read_only=True)
    album = AlbumDetailSerializer(read_only=True)

    class Meta:
        model = Music
        fields = ('id', 'title', 'artist', 'album', 'deezer_track_id', 'duration', 'deezer_id')


class PerfurSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    fav_artists = ArtistSerializer(many=True, read_only=True)
    albuns_preferidos = AlbumDetailSerializer(many=True, read_only=True)
    musicas_preferidas = MusicDetailSerializer(many=True, read_only=True)

    class Meta:
        model = Perfil
        fields = ('id', 'user', 'bio', 'foto', 'albuns_preferidos', 'musicas_preferidas', 'fav_artists')


class ConsertoSerializer(serializers.ModelSerializer):
    artista = serializers.PrimaryKeyRelatedField(queryset=Artist.objects.all())

    class Meta:
        model = Concerto
        fields = ('id', 'artista', 'local', 'data', 'link_bilhetes')


class ConsertoDetailSerializer(serializers.ModelSerializer):
    artista = ArtistSerializer(read_only=True)

    class Meta:
        model = Concerto
        fields = ('id', 'artista', 'local', 'data', 'link_bilhetes')


class ArtigoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Artigo
        fields = ('id', 'titulo', 'conteudo', 'autor', 'data_publicacao', 'capa_artigo')


class ArtigoMinimalSerializer(serializers.ModelSerializer):
    """Minimal serializer for nested artigo in comments"""
    class Meta:
        model = Artigo
        fields = ('id', 'titulo')


class ComentarioSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    artigo = ArtigoMinimalSerializer(read_only=True)

    class Meta:
        model = Comentario
        fields = ('id', 'user', 'artigo', 'texto', 'data_criacao')
        read_only_fields = ('data_criacao', 'artigo')


class AvaliacaoSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    album = AlbumDetailSerializer(read_only=True)
    musica = MusicDetailSerializer(read_only=True)
    likes_count = serializers.SerializerMethodField()
    user_has_liked = serializers.SerializerMethodField()

    class Meta:
        model = Avaliacao
        fields = ('id', 'user', 'album', 'musica', 'nota', 'comentario', 'data_criacao', 'likes_count', 'user_has_liked')
        read_only_fields = ('data_criacao', 'user')

    def get_likes_count(self, obj):
        return obj.like_set.count()

    def get_user_has_liked(self, obj):
        user = self.context['request'].user
        if not user.is_authenticated:
            return False
        return obj.like_set.filter(user=user).exists()

class LikeSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = Like
        fields = ('id', 'user', 'avaliacao')
        read_only_fields = ('user',)