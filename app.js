const express = require("express");
const {rotasAlunos} = require('./src/routes/alunoRoutes')
const app = express(); // cria uma instância do express, armazenando todos os métodos e funcionalidades em 'app'.

const PORTA = 8081; //Define a porta que o servidor irá escutar as requisições.

app.use(express.json()); //Configura o body-parser para interpretar corpos de requisição no formato JSON.

app.use("/alunos", rotasAlunos);

app.listen(PORTA, ()=>{
    console.log(`Servidor rodando em ${PORTA}!`)
});