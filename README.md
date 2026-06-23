# MusicWebsite

Projeto final desenvolvido para a disciplina de DIAM. A aplicacao junta um backend Django REST Framework com um frontend React/Vite para criar uma plataforma de descoberta e gestao de musica.

## Funcionalidades

- Catalogo de artistas, albuns e musicas.
- Integracao com a API publica do Deezer para pesquisar artistas e importar albuns/faixas.
- Autenticacao com tokens, perfis de utilizador e favoritos.
- Artigos, comentarios, avaliacoes e likes.
- Paginas publicas para artistas, albuns, faixas, artigos, membros e concertos.
- Area de staff para importar musica, gerir artigos, concertos, comentarios e avaliacoes.

## Stack tecnica

- Backend: Django 6, Django REST Framework, SQLite, django-cors-headers.
- Frontend: React 19, Vite, React Router, Axios, Bootstrap/Reactstrap.
- Integracao externa: Deezer API.

## Estrutura

```text
MusicWebsite/
|-- Music/                 # configuracao do projeto Django
|-- MusicApp/              # modelos, serializers, views e urls da API
|-- MusicApp-frontend/     # aplicacao React/Vite
|-- manage.py
|-- requirements.txt
`-- README.md
```

## Como executar localmente

### Backend

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt

$env:DJANGO_SECRET_KEY="dev-secret-key"
$env:DJANGO_DEBUG="True"

python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

A API fica disponivel em `http://127.0.0.1:8000/MusicApp/api/`.

### Frontend

Noutro terminal:

```powershell
cd MusicApp-frontend
npm install
npm run dev
```

O frontend fica disponivel em `http://localhost:5173`.

## Utilizacao

1. Criar um superutilizador no Django para aceder ao painel de staff.
2. Entrar no frontend com essa conta.
3. Abrir `Staff` para importar dados do Deezer e gerir conteudos.
4. Usar as paginas publicas para navegar por artistas, albuns, musicas, artigos, concertos e perfis.

## Dados locais

O ficheiro `db.sqlite3` e a pasta `media/` sao dados locais de desenvolvimento e nao sao publicados no repositorio. Depois de clonar o projeto, basta correr as migracoes e importar dados novamente pelo painel de staff.

## Variaveis de ambiente

As variaveis suportadas estao documentadas em `.env.example`. O projeto usa valores de desenvolvimento por defeito, mas para qualquer ambiente partilhado deve ser definida uma `DJANGO_SECRET_KEY` propria e `DJANGO_DEBUG=False`.

## Notas de desenvolvimento

- O frontend assume o backend em `http://127.0.0.1:8000`.
- As rotas da API estao concentradas em `MusicApp/urls.py`.
- As permissoes de escrita principais exigem utilizador autenticado e, nas operacoes de gestao, conta staff.
