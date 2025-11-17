-- SELECT 
--     esu.use_id, 
--     esu.usu_id, 
--     esu.esp_id, 
--     usu.usu_nome, 
--     strftime('%d/%m/%Y', usu.usu_nascimento) AS usu_nascimento,
--     esp.esp_mac,
    
--     temp.dados_valor AS temp_valor,
--     bpm.dados_valor AS bpm_valor,
--     oxig.dados_valor AS oxig_valor

-- FROM
--     usuariosEsp esu

-- INNER JOIN 
--     usuarios usu ON usu.usu_id = esu.usu_id

-- INNER JOIN 
--     esp ON esp.esp_id = esu.esp_id

-- -- Último dado de temperatura por use_id
-- LEFT JOIN (
--     SELECT d1.use_id, d1.dados_valor
--     FROM dados d1
--     INNER JOIN (
--         SELECT use_id, MAX(dados_id) AS max_id
--         FROM dados
--         WHERE dados_tipo = 'temperatura'
--         GROUP BY use_id
--     ) d2 ON d1.use_id = d2.use_id AND d1.dados_id = d2.max_id
-- ) AS temp ON temp.use_id = esu.use_id

-- -- Último dado de bpm por use_id
-- LEFT JOIN (
--     SELECT d1.use_id, d1.dados_valor
--     FROM dados d1
--     INNER JOIN (
--         SELECT use_id, MAX(dados_id) AS max_id
--         FROM dados
--         WHERE dados_tipo = 'bpm'
--         GROUP BY use_id
--     ) d2 ON d1.use_id = d2.use_id AND d1.dados_id = d2.max_id
-- ) AS bpm ON bpm.use_id = esu.use_id

-- -- Último dado de oxigenação por use_id
-- LEFT JOIN (
--     SELECT d1.use_id, d1.dados_valor
--     FROM dados d1
--     INNER JOIN (
--         SELECT use_id, MAX(dados_id) AS max_id
--         FROM dados
--         WHERE dados_tipo = 'oxigenacao'
--         GROUP BY use_id
--     ) d2 ON d1.use_id = d2.use_id AND d1.dados_id = d2.max_id
-- ) AS oxig ON oxig.use_id = esu.use_id

-- WHERE 
--     esu.use_id = (
--         SELECT MAX(t.use_id)
--         FROM usuariosEsp t
--         WHERE t.usu_id = esu.usu_id
--     )

-- GROUP BY 
--     usu.usu_id;



SELECT 
    usu.usu_id,
    usu.usu_nome,
    usu.usu_nascimento,
    esp.esp_id,
    esp.esp_mac,
    MAX(use.use_id) AS use_id,
    MAX(dad.dados_id) AS dados_id,
    (
        SELECT d.dados_valor
        FROM dados d
        WHERE d.use_id = use.use_id AND d.dados_tipo = "temperatura"
        ORDER BY d.dados_id DESC
        LIMIT 1
    ) AS temperatura,
    (
        SELECT d.dados_valor
        FROM dados d
        WHERE d.use_id = use.use_id AND d.dados_tipo = "oxigenacao"
        ORDER BY d.dados_id DESC
        LIMIT 1
    ) AS oxigenacao,
    (
        SELECT d.dados_valor
        FROM dados d
        WHERE d.use_id = use.use_id AND d.dados_tipo = "bpm"
        ORDER BY d.dados_id DESC
        LIMIT 1
    ) AS bpm

FROM
   usuarios usu
INNER JOIN
    usuariosEsp use
ON 
    use.usu_id = usu.usu_id
INNER JOIN 
    esp esp
ON
    esp.esp_id = use.esp_id
LEFT JOIN
    dados dad
ON
    dad.use_id = use.use_id
GROUP BY 
    usu.usu_id
;