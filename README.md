# Clube dos Jogos

Um clube do livro, só que para zerar jogos juntos com amigos! Crie múltiplos clubes, convide pessoas por link ou código, sorteie jogos com sistema de pesos justo e registre reviews com notas e tempo de jogo.

## Funcionalidades

- **Login com Google (Firebase Auth)** — participe de vários clubes ao mesmo tempo.
- **Tela Inicial & Meus Clubes** — crie um novo clube escolhendo nome, ícone, periodicidade dos sorteios, vigência dos jogos e número de jogos simultâneos, ou entre em clubes existentes por link/código de convite.
- **Multi-Admin** — o criador do clube é administrador e pode promover ou remover outros administradores em **Configurações**.
- **Sorteio justo com pesos** — início em peso 1, crescimento de `+0,5` ou `+1` por rodada não vencida, pausa automática (`peso 0`) após vencer e retorno para `peso 1` na rodada seguinte.
- **Escolha manual de jogo** — defina manualmente um jogo em qualquer vaga em andamento (sinalizado com selo `Manual`).
- **Banners automáticos (RAWG.io)** — seletor visual ao digitar o jogo, usando proxy serverless (`/api/games`) para manter a `RAWG_API_KEY` oculta no servidor.
- **Histórico & Reviews** — notas (0 a 10, opcionais sem afetar a média se em branco), tempo de jogo em horas, comentários, nota média e tempo médio.

## Configurar Firebase (Auth + Firestore)

1. No [Console do Firebase](https://console.firebase.google.com), ative **Authentication → Sign-in method → Google**.
2. Em **Authentication → Settings → Authorized domains**, adicione o domínio da Vercel (ex: `clubedosjogos.vercel.app`).
3. Ative **Firestore Database** e publique estas regras na aba **Regras**:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /clubs/{clubId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null
        && request.auth.uid in request.resource.data.adminIds
        && request.auth.uid in request.resource.data.memberIds;
      allow update: if request.auth != null && (
        request.auth.uid in resource.data.adminIds
        || request.auth.uid in request.resource.data.memberIds
      );
      allow delete: if request.auth != null
        && request.auth.uid in resource.data.adminIds;
    }

    match /gameCache/{queryId} {
      allow read, write: if request.auth != null;
    }
  }
}
```

4. Copie `.env.example` para `.env.local` (ou adicione na Vercel em **Environment Variables**) com as 6 chaves `VITE_FIREBASE_*` e `RAWG_API_KEY`.
