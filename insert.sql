   SELECT 
        dados_id,
        dados_tipo,
        dados_valor,
        strftime('%d/%m/%Y %H:%M:%S', dados_generate) AS dados_generate
    FROM 
        usuariosEsp esu
    INNER JOIN 
        dados dad 
    ON 
        esu.use_id = dad.use_id
    WHERE 
        esu.use_id = (
            SELECT 
                MAX(use_id)
            FROM 
                usuariosEsp t
            WHERE 
                t.usu_id = esu.usu_id
        )
    AND 
        usu_id = 5
    ORDER BY 
        dados_generate;