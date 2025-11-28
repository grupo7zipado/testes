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
        esu.usu_id =5
    ORDER BY 
        dados_generate;
    

--     SELECT 
--         dados_id,
--         dados_tipo,
--         dados_valor,
--         strftime('%d/%m/%Y %H:%M:%S', dados_generate) AS dados_generate
-- FROM 
--     usuariosEsp esu
-- INNER JOIN 
--     dados dad 
-- ON 
--     esu.use_id = dad.use_id
-- WHERE 
--     -- pega o ultimo relacionamento esp <> usuario
--     esu.use_id = ( 
--         SELECT 
--             MAX(use_id) 
--         FROM 
--             usuariosEsp t
--         WHERE 
--             t.usu_id = esu.usu_id
--     )
-- -- fitrar pro id
-- AND 
--     usu_id = 1
-- ORDER BY 
--     dados_generate

--     -- aaaaa
--     -- ta pegando so o id 24

--     SELECT 
--         *
--     FROM 
--         usuarios usu
--     INNER JOIN 
--         usuariosEsp use 
--     ON 
--         usu.usu_id = use.usu_id
--     INNER JOIN 
--         dados dad
--     ON 
--         dad.use_id = use.use_id 
    