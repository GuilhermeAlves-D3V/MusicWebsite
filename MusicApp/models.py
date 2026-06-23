from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone
import datetime

class Genre(models.Model):
    name = models.CharField(max_length=100)
    description = models.TextField()

    def __str__(self):
        return self.name


class Artist(models.Model):
    name = models.CharField(max_length=200)
    biography = models.TextField(null=True, blank=True)
    photo_url = models.URLField(null=True, blank=True)
    genre = models.ManyToManyField(Genre)
    deezer_id = models.IntegerField(null=True, blank=True)

    def __str__(self):
        return self.name


class Album(models.Model):
    title = models.CharField(max_length=200)
    artist = models.ForeignKey(Artist, on_delete=models.CASCADE)
    release_date = models.DateField(null=True, blank=True)
    cover_url = models.URLField(null=True, blank=True)
    deezer_id = models.IntegerField(null=True, blank=True)

    def __str__(self):
        return self.title


class Music(models.Model):
    title = models.CharField(max_length=200)
    artist = models.ForeignKey(Artist, on_delete=models.CASCADE)
    album = models.ForeignKey(Album, on_delete=models.CASCADE)
    deezer_track_id = models.CharField(max_length=100, null=True, blank=True)
    duration = models.IntegerField(null=True, blank=True)
    deezer_id = models.IntegerField(null=True, blank=True)

    def __str__(self):
        return self.title


class Concerto(models.Model):
    artista = models.ForeignKey(Artist, on_delete=models.CASCADE)
    local = models.CharField(max_length=200)
    data = models.DateField()
    link_bilhetes = models.URLField(null=True, blank=True)

    def __str__(self):
        return f'{self.artista.name} - {self.local} ({self.data})'

    def concerto_proximo(self):
        return self.data >= timezone.now().date()


class Artigo(models.Model):
    titulo = models.CharField(max_length=300)
    conteudo = models.TextField()
    autor = models.CharField(max_length=100)
    data_publicacao = models.DateTimeField('data de publicacao', auto_now_add=True)
    capa_artigo = models.ImageField(upload_to='artigos/', null=True, blank=True)

    def __str__(self):
        return self.titulo

    def publicado_recentemente(self):
        return self.data_publicacao >= timezone.now() - datetime.timedelta(days=7)


class Perfil(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    bio = models.TextField(null=True, blank=True)
    foto = models.ImageField(upload_to='perfis/', null=True, blank=True)
    albuns_preferidos = models.ManyToManyField(Album, blank=True)
    musicas_preferidas = models.ManyToManyField(Music, blank=True)
    fav_artists = models.ManyToManyField(Artist, blank=True)

    def __str__(self):
        return self.user.username

class Comentario(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    artigo = models.ForeignKey(Artigo, on_delete=models.CASCADE)
    texto = models.TextField()
    data_criacao = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'{self.user.username} - {self.artigo.titulo}'


class Avaliacao(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    album = models.ForeignKey(Album, on_delete=models.SET_NULL, null=True, blank=True)
    musica = models.ForeignKey(Music, on_delete=models.SET_NULL, null=True, blank=True)
    nota = models.IntegerField()  # 1 a 5
    comentario = models.TextField(null=True, blank=True)
    data_criacao = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        alvo = self.album or self.musica
        return f'{self.user.username} - {alvo} ({self.nota}/5)'


class Like(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    avaliacao = models.ForeignKey(Avaliacao, on_delete=models.CASCADE)

    class Meta:
        unique_together = ('user', 'avaliacao')

    def __str__(self):
        return f'{self.user.username} liked {self.avaliacao}'