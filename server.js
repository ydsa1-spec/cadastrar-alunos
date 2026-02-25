const express = require('express');
const path = require('path');
const mysql = require('mysql2');

const app = express();

// Permitir receber dados do formulário
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(__dirname));

// CONEXÃO COM O BANCO
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',        // seu usuário do MySQL
    password: '',         // senha vazia
    database: 'cadastro'  // nome do banco/schema
});

db.connect(err => {
    if (err) return console.error('Erro ao conectar ao banco:', err);
    console.log('Conectado ao MySQL!');
});

// ROTA PRINCIPAL
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'home.html'));
});

// ROTA DO CADASTRO
app.get('/cadastro', (req, res) => {
    res.sendFile(path.join(__dirname, 'cadastro.html'));
});

// RECEBER DADOS DO FORMULÁRIO
app.post('/cadastro', (req, res) => {
    const { nome, email, curso } = req.body;

    if (!nome || !email || !curso) {
        return res.send('Preencha todos os campos!');
    }

    const sql = 'INSERT INTO alunos (nome, email, curso) VALUES (?, ?, ?)';
    db.query(sql, [nome, email, curso], (err, result) => {
        if (err) {
            console.error('Erro ao inserir no banco:', err);
            return res.send('Erro ao cadastrar!');
        }
        // redireciona para a lista de alunos depois de cadastrar
        res.redirect('/alunos');
    });
});

// ROTA PARA LISTAR ALUNOS (ESTILIZADO)
app.get('/alunos', (req, res) => {
    const sql = 'SELECT * FROM alunos';
    db.query(sql, (err, results) => {
        if (err) return res.send('Erro ao buscar alunos');

        let html = `
        <div style="font-family: Arial, sans-serif; padding: 30px;">
            <h1 style="color:#006b3f; text-align:center;">Lista de Alunos</h1>
            <div style="display:flex; flex-wrap:wrap; gap:20px; justify-content:center;">`;

        results.forEach(a => {
            html += `
            <div style="
                background:white;
                padding:20px;
                border-radius:12px;
                box-shadow:0 8px 20px rgba(0,0,0,0.2);
                width:250px;
            ">
                <p><strong>Nome:</strong> ${a.nome}</p>
                <p><strong>Email:</strong> ${a.email}</p>
                <p><strong>Curso:</strong> ${a.curso}</p>
            </div>`;
        });

        html += `
            </div>
            <a href="/cadastro" style="display:block; margin-top:30px; text-align:center; color:#006b3f;">← Voltar para cadastro</a>
        </div>`;

        res.send(html);
    });
});

// INICIAR SERVIDOR
app.listen(3000, () => console.log("Servidor rodando em http://localhost:3000"));