// SQL
import { SqlLastDataUser, SqlSelectAllDataUser } from "./sqlite.js"
import { initDB } from "../../db.js" 
const db = await initDB()
// Seleciona todos os Dados relacionado ao ultimo relacionamento do usuario com um esp
export const AllDataUser = async ( request, response)=>{
    try {

        // Recebe os dados do body
        const { use_id} = request.params;
        
        // Verifica os dados 
        if(!use_id){
            return response.status(400).json({
                message: "invalid data"
            })
        }

        // Seleciona os dados do usuario
        const values = [ use_id];
        const res = await db.all( SqlSelectAllDataUser, values);
        console.log(res);
        
        

        // Retorna os dados
        return response.status(200).json({
            message:"sucesso",
            data: res
        })

    // Em caso de erro
    } catch (error) {
        return response.status(400).json({
            message:"error",
            error: error
        })
    }
};

//Retorna os ultimos registro de todos de cada usuario
export const LastDataUsers = async ( request, response)=>{
    try {

        // selecionas os dados do usuarios
        const res = await db.all(SqlLastDataUser);
        console.log(res);
        
        const respostaTratada = res        

        // Retorna sucesso
        return response.status(200).json({
            message: "sucesso",
            data: respostaTratada
        })

    // Em caso de erro
    } catch (error) {
        return response.status(400).json({
            message:"error",
            error: error
        })
    }
};

