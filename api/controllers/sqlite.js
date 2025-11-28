// cadastro de esp
export const SqlCadastroEsp = `
    INSERT INTO 
        esp( 
            esp_mac
        )   
    VALUE 
        (
            ?
        )
    ;
`
;

// cadastro de usuarios
export const SqlCadastroUsuario = `
    INSERT INTO 
        usuarios( 
            usu_nome, 
            usu_nascimento
        ) 
    VALUE 
        ( 
            ?, 
            ?
        );
`
;

// cadastro do relacionamento usuario <> esp
export const SqlCadastroUsuarioEsp = `
    INSERT INTO 
        usuariosEsp( 
            usu_id, 
            esp_id
        ) 
    VALUE( 
        ?, 
        ?
    )
    ;
`
;


export const SqlSelectAllDataUser = `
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
        usu_id = ?
    ORDER BY 
        dados_generate;

`;

export const SqlLastDataUser = `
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
        WHERE d.use_id = use.use_id AND d.dados_tipo = 'temperatura'
        ORDER BY d.dados_id DESC
        LIMIT 1
    ) AS temp_valor,
    (
        SELECT d.dados_valor
        FROM dados d
        WHERE d.use_id = use.use_id AND d.dados_tipo = 'oxigenacao'
        ORDER BY d.dados_id DESC
        LIMIT 1
    ) AS oxig_valor,
    (
        SELECT d.dados_valor
        FROM dados d
        WHERE d.use_id = use.use_id AND d.dados_tipo = 'bpm'
        ORDER BY d.dados_id DESC
        LIMIT 1
    ) AS bpm_valor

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
`

export const SqlDadosUsuarios = `
    SELECT 
        usu_nome,
        usu_nascimento
    FROM 
        usuarios
    WHERE 
        usu_id = ?
    ;
`
;

export const SqlTodosUsuarios = `
    SELECT 
        usu_id, 
        usu_nome 
    FROM 
        usuarios
    ;
`
;

export const SqlTodosEsps = `
    SELECT
        esp_id,
        esp_mac
    FROM
        esp
    ;
`
;

export const SqlStatusUpdateUsuariosEsp = `
UPDATE 
    usuariosEsp
SET 
    use_status = 1
WHERE 
    esp_id = ?
`
;

export const SqlEspJaCadastrado = `
    SELECT 
        * 
    FROM 
        esp 
    WHERE 
        esp_mac = ?
    LIMIT 
        1    
    ;
`
;

