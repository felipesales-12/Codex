# Passo Studio
Sirva a raiz desta branch como site estático HTTPS. A rotação começa no primeiro cadastro e usa o dia local. Os exemplos são fotos do Unsplash e os prompts usam seis roteiros editáveis. A marcação de publicação é manual.

## Firebase
1. Crie um projeto dedicado no console Firebase e registre um app Web.
2. Em Authentication, habilite E-mail/senha e autorize o domínio do site.
3. Crie o Cloud Firestore e publique firestore.rules no projeto dedicado. Cada conta só tem acesso à própria pasta. Não use regras de teste.
4. Em Minha conta, insira o objeto firebaseConfig público em JSON, e-mail e uma senha nova. Clique em Criar conta. No segundo aparelho, configure o mesmo projeto e clique em Entrar. Nunca cole credenciais administrativas.
5. Abra o site novamente para carregar alterações feitas em outro aparelho. Evite editar ao mesmo tempo em dois aparelhos. O modo local permanece no navegador e é separado da conta. Use um aparelho pessoal.
