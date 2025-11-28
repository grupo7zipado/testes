// SQL
import { SqlLastDataUser, SqlSelectAllDataUser } from "./sqlite.js"
import { initDB } from "../../db.js" 
const db = initDB()
// Seleciona todos os Dados relacionado ao ultimo relacionamento do usuario com um esp
export const AllDataUser = ( request, response)=>{
    
    try {

        // Recebe os dados do body
        const { usu_id} = request.params;
        console.log("usu_id");
        console.log(usu_id);
        
        // Verifica os dados 
        if(!usu_id){
            return response.status(400).json({
                message: "invalid data"
            })
        }

        // Seleciona os dados do usuario
        const values = [ usu_id];
        const stmt = db.prepare(SqlSelectAllDataUser);
        const res = stmt.all(values);

        // Retorna os dados
        return response.status(200).json({
            message:"sucesso",
            data: res
        })

    // Em caso de erro
    } catch (error) {
        console.log(error);
        
        return response.status(400).json({
            message:"error",
            error: error
        })
    }
};

//Retorna os ultimos registro de todos de cada usuario
export const LastDataUsers = ( request, response)=>{
    try {

        // selecionas os dados do usuarios
        const stmt =  db.prepare(SqlLastDataUser);
        const res = stmt.all();

        // Retorna sucesso
        return response.status(200).json({
            message: "sucesso",
            data: res
        })

    // Em caso de erro
    } catch (error) {
        console.log(error);
        
        return response.status(400).json({
            message:"error",
            error: error
        })
    }
};

