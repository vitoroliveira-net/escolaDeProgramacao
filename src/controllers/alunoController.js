const { default: Message } = require('tedious/lib/message');
const {parseDateBd} = require('../utils/dateUtils')
const {alunoModel} = require('../models/alunoModel');
const { Op } = require('sequelize');

const alunoController = {
    listarAlunos: async(req, res)=>{
        try {
            let {ID_Aluno, nomeAluno} = req.query;

            let conditions = [];
            
            if (ID_Aluno) {
                conditions.ID_Aluno = ID_Aluno;
            }
            if (nomeAluno) {
                conditions.nomeAluno = nomeAluno;
            }

            let alunos = await alunoModel.findAll({
                where: {
                    [Op.or]:[
                        {ID_Aluno: {[Op.eq]: conditions.ID_Aluno}},
                        {nomeAluno: {[Op.substring]: conditions.nomeAluno}}]
            }});

            alunos = alunos.map(aluno => {
                aluno.dataNascimentoAluno = parseDateBd(aluno.dataNascimentoAluno);
                return aluno;
            });

            return res.status(200).json(alunos);
        } catch (error) {
            console.error('Erro ao listar alunos', error)
            return res.status(500).json({message: 'Erro ao listar alunos'})
        }
    }, 
    cadastrarAluno: async(req, res)=>{
        try {
            
            const {nomeAluno, cpfAluno, dataNascimentoAluno, emailAluno, telefoneAluno, enderecoAluno} = req.body;

            if (!nomeAluno || !cpfAluno || !dataNascimentoAluno || !emailAluno){
                return res.status(400).json({message: "Campos obrigatórios não preenchidos!"});
            } 

            let aluno = await alunoModel.findOne({where: {
                [Op.or]: [
                    {cpfAluno},
                    {emailAluno}
                ]
            }});

            if(aluno){
                return res.status(409).json({message: 'Aluno já cadastrado!'});
            }

            await alunoModel.create({nomeAluno, cpfAluno, dataNascimentoAluno, emailAluno, telefoneAluno, enderecoAluno});

            return res.status(201).json({message: 'Aluno cadastrado com sucesso!'});

        } catch (error) {
            console.error("Erro ao cadastrar aluno!", error);
            return res.status(500).json({message: "Erro ao cadastrar aluno!"})
        }
    },
   atualizarAluno: async (req, res) => {
    try {
        const { ID_Aluno } = req.params;
        const { nomeAluno, cpfAluno, dataNascimentoAluno, emailAluno, telefoneAluno, enderecoAluno } = req.body;

        let aluno = await alunoModel.findByPk(ID_Aluno);

        if (!aluno) {
            return res.status(404).json({ message: 'Aluno não encontrado!' });
        }

        if (cpfAluno) {
            const cpfExistente = await alunoModel.findOne({
                where: { cpfAluno, ID_Aluno: { [Op.ne]: ID_Aluno } }
            });

            if (cpfExistente) {
                return res.status(409).json({ message: 'CPF já está em uso por outro aluno.' });
            }
        }
        if (emailAluno) {
            const emailExistente = await alunoModel.findOne({
                where: { emailAluno, ID_Aluno: { [Op.ne]: ID_Aluno } }
            });

            if (emailExistente) {
                return res.status(409).json({ message: 'Email já está em uso por outro aluno.' });
            }
        }

        let dadosAtualizado = {
            nomeAluno,
            cpfAluno,
            dataNascimentoAluno,
            emailAluno,
            telefoneAluno,
            enderecoAluno
        };

        await alunoModel.update(dadosAtualizado, { where: { ID_Aluno } });

        aluno = await alunoModel.findByPk(ID_Aluno);
        return res.status(200).json({ message: 'Aluno atualizado com sucesso', Aluno: aluno });

    } catch (error) {
        console.error("Erro ao atualizar aluno!", error);
        return res.status(500).json({ message: "Erro ao atualizar aluno!" });
    };
  },
    deletarAluno: async(req, res)=>{

       try {

        const {ID_Aluno} = req.params;
        let aluno = await alunoModel.findByPk(ID_Aluno);

        if (!aluno) {
            return res.status(404).json({ message: 'Aluno não encontrado!' });
        }

        let nomeAluno = aluno.nomeAluno;

        let result = await alunoModel.destroy({where: {ID_Aluno}});

        if (result>0) {
            return res.status(200).json({message: `${nomeAluno} foi excluido com sucesso!`});
        } else{
            return res.status(404).json({message: 'Erro ao Excluir aluno!'});
        }

        } catch (error) {
            console.error('Erro ao excluir aluno:', error);
            return res.status(500).json({message: 'Erro ao excluir aluno'});
        }

    }
};

module.exports= {alunoController};