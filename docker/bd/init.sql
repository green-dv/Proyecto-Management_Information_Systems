CREATE SCHEMA IF NOT EXISTS schema_db;
CREATE SCHEMA IF NOT EXISTS schema_dwh;
SET search_path TO schema_db;

CREATE TABLE aula (
    id_aula SERIAL PRIMARY KEY,
    codigo_aula VARCHAR(50) NOT NULL,
    capacidad_maxima INT NOT NULL,
    tipo_pizarra VARCHAR(50),
    tiene_proyector BOOLEAN DEFAULT FALSE,
    tiene_computadora BOOLEAN DEFAULT FALSE,
    ubicacion_sede VARCHAR(100)
);

CREATE TABLE estudiante (
    id_estudiante SERIAL PRIMARY KEY,
    ci VARCHAR(20) UNIQUE NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE,
    password VARCHAR(255),
    zona VARCHAR(100),
    calle VARCHAR(100),
    numero VARCHAR(20),
    telefono VARCHAR(50)
);

CREATE TABLE docente (
    id_docente SERIAL PRIMARY KEY,
    ci VARCHAR(20) UNIQUE NOT NULL,
    nombres VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE,
    password VARCHAR(255),
    zona VARCHAR(100),
    calle VARCHAR(100),
    numero VARCHAR(20),
    telefono VARCHAR(50),
    fecha_comienzo_laboral DATE,
    nivel_certificacion VARCHAR(50),
    especialidad VARCHAR(100)
);

CREATE TABLE personal (
    id_personal SERIAL PRIMARY KEY,
    ci VARCHAR(20) UNIQUE NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    rol VARCHAR(50) NOT NULL,
    email VARCHAR(100) UNIQUE,
    password VARCHAR(255),
    zona VARCHAR(100),
    calle VARCHAR(100),
    numero VARCHAR(20),
    telefono VARCHAR(50)
);

CREATE TABLE libro (
    id_libro SERIAL PRIMARY KEY,
    titulo VARCHAR(150) NOT NULL,
    autores VARCHAR(150),
    isbn VARCHAR(50) UNIQUE,
    tipo VARCHAR(50),
    precio_venta DECIMAL(10,2),
    stock INT
);

CREATE TABLE programa (
    id_programa SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL
);

CREATE TABLE nivel (
    id_nivel SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL
);

CREATE TABLE tipo_modulo (
    id_tipo SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL
);

CREATE TABLE nombre_modulo (
    id_nombre SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    id_nivel INT REFERENCES nivel(id_nivel),
    id_programa INT REFERENCES programa(id_programa),
    id_siguiente INT REFERENCES nombre_modulo(id_nombre) NULL
);

CREATE TABLE modulo (
    id_modulo SERIAL PRIMARY KEY,
    id_nombre INT REFERENCES nombre_modulo(id_nombre),
    paralelo VARCHAR(20) NOT NULL,
    id_tipo INT REFERENCES tipo_modulo(id_tipo),
    fecha_inicio DATE NOT NULL
);

CREATE TABLE asignacion_academica (
    id_asignacion SERIAL PRIMARY KEY,
    id_modulo INT REFERENCES modulo(id_modulo),
    id_docente INT REFERENCES docente(id_docente),
    id_aula INT REFERENCES aula(id_aula)
);

CREATE TABLE inscripcion (
    id_inscripcion SERIAL PRIMARY KEY,
    id_estudiante INT REFERENCES estudiante(id_estudiante),
    id_modulo INT REFERENCES modulo(id_modulo),
    fecha_inscripcion DATE DEFAULT CURRENT_DATE,
    beca INT DEFAULT 0
);

CREATE TABLE pago (
    id_pago SERIAL PRIMARY KEY,
    id_inscripcion INT REFERENCES inscripcion(id_inscripcion),
    id_personal INT REFERENCES personal(id_personal),
    fecha_pago DATE DEFAULT CURRENT_DATE,
    monto DECIMAL(10,2) NOT NULL,
    metodo_pago VARCHAR(50),
    tipo_pago VARCHAR(50),
    estado VARCHAR(50)
);

CREATE TABLE nota (
    id_nota SERIAL PRIMARY KEY,
    id_inscripcion INT REFERENCES inscripcion(id_inscripcion),
    n_examen INT,
    writing DECIMAL(5,2),
    grammar DECIMAL(5,2),
    vocabulary DECIMAL(5,2),
    listening DECIMAL(5,2),
    speaking DECIMAL(5,2)
);

CREATE TABLE transaccion_libro (
    id_transaccion SERIAL PRIMARY KEY,
    id_estudiante INT REFERENCES estudiante(id_estudiante),
    id_libro INT REFERENCES libro(id_libro),
    id_personal INT REFERENCES personal(id_personal),
    fecha_transaccion DATE DEFAULT CURRENT_DATE,
    tipo_transaccion VARCHAR(20) NOT NULL,
    nro_recibo VARCHAR(50),
    precio DECIMAL(10,2)
);
















-------------------------------------------------------------------
-------------------------------------------------------------------
-------------------------------------------------------------------
-------------------------------------------------------------------
-------------------------------------------------------------------
-------------------------------------------------------------------

SET search_path TO schema_dwh;


CREATE TABLE dim_tiempo (
    id_tiempo SERIAL PRIMARY KEY,
    fecha DATE NOT NULL,
    anio INT NOT NULL,
    semestre INT NOT NULL, 
    trimestre INT NOT NULL,
    bimestre INT NOT NULL,  
    mes INT NOT NULL,
    dia INT NOT NULL
);

CREATE TABLE dim_estudiante (
    sk_estudiante SERIAL PRIMARY KEY,
    id_estudiante INT NOT NULL, 
    ci VARCHAR(20) NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    email VARCHAR(100),
    zona VARCHAR(100),
    calle VARCHAR(100)
);

CREATE TABLE dim_docente (
    sk_docente SERIAL PRIMARY KEY,
    id_docente INT NOT NULL,
    ci VARCHAR(20) NOT NULL,
    nombres VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    email VARCHAR(100),
    zona VARCHAR(100),
    nivel_certificacion VARCHAR(50),     
    especialidad VARCHAR(100)     
);

CREATE TABLE dim_modulo (
    sk_modulo SERIAL PRIMARY KEY,
    id_modulo INT NOT NULL,
    nivel VARCHAR(50) NOT NULL,
    nombre VARCHAR(50) NOT NULL,
    tipo VARCHAR(50) NOT NULL,
    paralelo VARCHAR(20) NOT NULL,
    programa VARCHAR(100) NOT NULL
);

CREATE TABLE dim_aula (
    sk_aula SERIAL PRIMARY KEY,
    id_aula INT NOT NULL,
    codigo_aula VARCHAR(50) NOT NULL,
    capacidad_maxima INT NOT NULL,
    tipo_pizarra VARCHAR(50),
    tiene_proyector BOOLEAN DEFAULT FALSE,
    ubicacion_sede VARCHAR(100),
    tiene_computadora BOOLEAN DEFAULT FALSE 
);

CREATE TABLE dim_personal (
    sk_personal SERIAL PRIMARY KEY,
    id_personal INT NOT NULL,
    ci VARCHAR(20) NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    rol VARCHAR(50) NOT NULL,
    email VARCHAR(100)
);

CREATE TABLE dim_libro (
    sk_libro SERIAL PRIMARY KEY,
    id_libro INT NOT NULL,
    titulo VARCHAR(150) NOT NULL,
    autores VARCHAR(150),
    isbn VARCHAR(50),
    tipo VARCHAR(50),         
    tipo_transaccion VARCHAR(50)  
);

CREATE TABLE hechos_finanzas (
    id_hecho_finanzas SERIAL PRIMARY KEY,
    id_inscripcion_oltp INT UNIQUE,
    id_pago_oltp INT UNIQUE,
    sk_personal INT NOT NULL REFERENCES dim_personal(sk_personal),
    sk_estudiante INT NOT NULL REFERENCES dim_estudiante(sk_estudiante),
    id_tiempo INT NOT NULL REFERENCES dim_tiempo(id_tiempo),
    sk_modulo INT NOT NULL REFERENCES dim_modulo(sk_modulo),
    monto DECIMAL(10,2) NOT NULL,
    tipo_pago VARCHAR(50),
    metodo_pago VARCHAR(50),
    estado VARCHAR(50),
    beca INT DEFAULT 0 
);

CREATE TABLE hechos_operaciones_academicas (
    id_hecho_operaciones SERIAL PRIMARY KEY,
    id_inscripcion_oltp INT UNIQUE,
    id_tiempo INT NOT NULL REFERENCES dim_tiempo(id_tiempo),
    sk_estudiante INT NOT NULL REFERENCES dim_estudiante(sk_estudiante),
    sk_modulo INT NOT NULL REFERENCES dim_modulo(sk_modulo),
    sk_docente INT NOT NULL REFERENCES dim_docente(sk_docente),
    sk_aula INT NOT NULL REFERENCES dim_aula(sk_aula),
    cantidad_inscritos INT NOT NULL
);


CREATE TABLE hechos_rendimiento_estudiantil (
    id_hecho_rendimiento SERIAL PRIMARY KEY,
    id_inscripcion_oltp INT UNIQUE,
    sk_estudiante INT NOT NULL REFERENCES dim_estudiante(sk_estudiante),
    id_tiempo INT NOT NULL REFERENCES dim_tiempo(id_tiempo),
    sk_modulo INT NOT NULL REFERENCES dim_modulo(sk_modulo),
    sk_docente INT NOT NULL REFERENCES dim_docente(sk_docente),
    sk_aula INT NOT NULL REFERENCES dim_aula(sk_aula),
    nota_writing DECIMAL(5,2),
    nota_grammar DECIMAL(5,2),
    nota_vocabulary DECIMAL(5,2),
    nota_listening DECIMAL(5,2),
    nota_speaking DECIMAL(5,2),
    nota_examen_grado DECIMAL(5,2),
    promedio_final DECIMAL(5,2),
    modulos_reprobados_historico INT DEFAULT 0,
    porcentaje_programa_completado DECIMAL(5,2) DEFAULT 0.00,
    meses_inactivos INT DEFAULT 0
);

CREATE TABLE hechos_material_didactico (
    id_hecho_material SERIAL PRIMARY KEY,
    id_transaccion_oltp INT UNIQUE,
    sk_personal INT NOT NULL REFERENCES dim_personal(sk_personal),
    sk_estudiante INT NOT NULL REFERENCES dim_estudiante(sk_estudiante),
    id_tiempo INT NOT NULL REFERENCES dim_tiempo(id_tiempo),
    sk_libro INT NOT NULL REFERENCES dim_libro(sk_libro),
    nro_recibo VARCHAR(50),
    precio_venta DECIMAL(10,2),
    cantidad INT NOT NULL
);

CREATE TABLE hechos_prediccion_avance_rf (
    id_hecho_prediccion SERIAL PRIMARY KEY,
    id_tiempo INT NOT NULL REFERENCES dim_tiempo(id_tiempo), 
    sk_estudiante INT NOT NULL REFERENCES dim_estudiante(sk_estudiante),
    sk_modulo INT NOT NULL REFERENCES dim_modulo(sk_modulo),  
    probabilidad_exito DECIMAL(5,2) NOT NULL,
    probabilidad_retraso DECIMAL(5,2) NOT NULL,
    clase_predicha VARCHAR(50) NOT NULL
);



INSERT INTO schema_dwh.dim_tiempo (fecha, anio, semestre, trimestre, bimestre, mes, dia)
SELECT 
    datum AS fecha,
    EXTRACT(YEAR FROM datum) AS anio,
    CASE WHEN EXTRACT(MONTH FROM datum) <= 6 THEN 1 ELSE 2 END AS semestre,
    EXTRACT(QUARTER FROM datum) AS trimestre,
    CEIL(EXTRACT(MONTH FROM datum) / 2.0) AS bimestre,
    EXTRACT(MONTH FROM datum) AS mes,
    EXTRACT(DAY FROM datum) AS dia
FROM (
    -- Cambia las fechas según necesites (Ej: 2020 al 2030)
    SELECT generate_series('2020-01-01'::DATE, '2030-12-31'::DATE, '1 day'::interval) AS datum
) series;


CREATE UNIQUE INDEX idx_unique_estudiante ON schema_dwh.dim_estudiante (id_estudiante);
CREATE UNIQUE INDEX idx_unique_docente ON schema_dwh.dim_docente (id_docente);
CREATE UNIQUE INDEX idx_unique_modulo ON schema_dwh.dim_modulo (id_modulo);
CREATE UNIQUE INDEX idx_unique_aula ON schema_dwh.dim_aula (id_aula);
CREATE UNIQUE INDEX idx_unique_personal ON schema_dwh.dim_personal (id_personal);
CREATE UNIQUE INDEX idx_unique_libro ON schema_dwh.dim_libro (id_libro);



INSERT INTO schema_dwh.dim_tiempo (fecha, anio, semestre, trimestre, bimestre, mes, dia)
SELECT 
    datum AS fecha,
    EXTRACT(YEAR FROM datum) AS anio,
    CASE WHEN EXTRACT(MONTH FROM datum) <= 6 THEN 1 ELSE 2 END AS semestre,
    EXTRACT(QUARTER FROM datum) AS trimestre,
    CEIL(EXTRACT(MONTH FROM datum) / 2.0) AS bimestre,
    EXTRACT(MONTH FROM datum) AS mes,
    EXTRACT(DAY FROM datum) AS dia
FROM (
    -- Cambia las fechas según necesites (Ej: 2020 al 2030)
    SELECT generate_series('2020-01-01'::DATE, '2030-12-31'::DATE, '1 day'::interval) AS datum
) series;
































----------------------------------------------------------------------------------------------------------
----------------------------------------------------------------------------------------------------------
----------------------------------------------------------------------------------------------------------
----------------------------------------------------------------------------------------------------------
----------------------------------------------------------------------------------------------------------
SET search_path TO schema_db;



DO $$
DECLARE
    nombres_masc VARCHAR[] := ARRAY['Alejandro', 'Daniel', 'Carlos', 'Andrés', 'Fernando', 'Santiago', 'Javier', 'Rodrigo', 'Mauricio', 'Gabriel', 'Marcelo', 'Hugo', 'Luis', 'Jorge', 'Christian', 'Juan', 'José', 'Mario', 'Pedro', 'David','Patrick', 'Oliver', 'Esteban', 'Jorge', 'Julian', 'Miguel', 'Victor', 'Leandro', 'Marco', 'Antonio', 'Nicolás', 'Alexander', 'Benjamin', 'Leonardo', 'Manuel', 'Vicente', 'Jesus', 'Kevin', 'Joshua', 'Ricardo', 'Mauricio', 'Luciano', 'Valentin', 'Franco', 'Álvaro', 'John', 'Jhon', 'Sergio', 'Ignacio', 'Iván'];
    nombres_fem VARCHAR[] := ARRAY['Sofía', 'Valentina', 'Mariana', 'Camila', 'Andrea', 'Natalia', 'Lucía', 'Fernanda', 'Paola', 'Gabriela', 'Claudia', 'Valeria', 'Daniela', 'Jessica', 'Alejandra', 'Juana', 'María', 'Abigail', 'Barbara', 'Diana', 'Clara', 'Angela', 'Alba', 'Julieta', 'Jimena', 'Ximena', 'Josefina', 'Rebeca', 'Isidora', 'Adriana', 'Nataly','Melvi','Amanda', 'Noemi','Renata', 'Abril','Luciana', 'Laura', 'Ashley', 'Cristina', 'Catalina', 'Victoria', 'Isabela', 'Sofía', 'Samantha'];
    apellidos VARCHAR[] := ARRAY['Mamani', 'Quispe', 'Flores', 'Vargas', 'Mendoza', 'Gutiérrez', 'Fernández', 'López', 'Rojas', 'Suárez', 'Camacho', 'Torres', 'Silva', 'Pérez', 'Benítez', 'Velasco', 'Pinto', 'Poma', 'Miranda', 'Aparicio', 'Quispe', 'Choque', 'Mamani', 'Flores', 'Condori', 'Vargas', 'Rodríguez', 'Mendoza', 'Canaviri', 'Medrano', 'Caro', 'Bolaños', 'Mendiola', 'Huasca', 'Rojas', 'López', 'Gisbert', 'Quisbert', 'Iturralde', 'Cabrera', 'Salinas', 'Quiroga', 'Pacheco', 'Alvarez', 'Escobar', 'Molina', 'Moscoso', 'Martinez', 'Castillo'];
    zonas VARCHAR[] := ARRAY['Miraflores', 'Calacoto', 'Sopocachi', 'Obrajes', 'San Pedro', 'Irpavi', 'Achumani', 'Villa Fátima', 'Centro', 'Cota Cota'];
    roles VARCHAR[] := ARRAY['Inscripciones', 'Cajero', 'Asesor Académico', 'Administrador de Sistema'];
    certificaciones VARCHAR[] := ARRAY['TOEFL iBT', 'TESOL', 'CELTA', 'Cambridge CAE', 'Ninguna'];
    especialidades VARCHAR[] := ARRAY['Niños Regular', 'Junior Regular', 'Adultos Regular', 'Adultos Acelerado', 'Inglés Corporativo / B2B'];

    v_nombre VARCHAR;
    v_apellido VARCHAR;
    v_zona VARCHAR;
    v_ci VARCHAR;
    v_email VARCHAR;
    i INT;
BEGIN

    FOR i IN 1..20 LOOP
        IF i % 2 = 0 THEN
            v_nombre := nombres_masc[1 + floor(random() * array_length(nombres_masc, 1))::int];
        ELSE
            v_nombre := nombres_fem[1 + floor(random() * array_length(nombres_fem, 1))::int];
        END IF;
        v_apellido := apellidos[1 + floor(random() * array_length(apellidos, 1))::int];
        v_zona := zonas[1 + floor(random() * array_length(zonas, 1))::int];
        v_ci := (4000000 + floor(random() * 5000000))::varchar;
        v_email := lower(v_nombre) || '.' || lower(v_apellido) || i || '@cba.edu';

        INSERT INTO personal (ci, nombre, rol, email, password, zona, calle, numero, telefono)
        VALUES (
            v_ci, 
            v_nombre, 
            roles[1 + floor(random() * array_length(roles, 1))::int], 
            v_email, 
            '$2b$10$UnPasswordEncriptadoRandom', 
            v_zona, 
            'Av. Principal', 
            (1 + floor(random() * 150))::varchar, 
            (60000000 + floor(random() * 19000000))::varchar
        );
    END LOOP;

    FOR i IN 1..30 LOOP
        IF i % 2 = 0 THEN
            v_nombre := nombres_masc[1 + floor(random() * array_length(nombres_masc, 1))::int];
        ELSE
            v_nombre := nombres_fem[1 + floor(random() * array_length(nombres_fem, 1))::int];
        END IF;
        v_apellido := apellidos[1 + floor(random() * array_length(apellidos, 1))::int] || ' ' || apellidos[1 + floor(random() * array_length(apellidos, 1))::int];
        v_zona := zonas[1 + floor(random() * array_length(zonas, 1))::int];
        v_ci := (3000000 + floor(random() * 5000000))::varchar;
        v_email := lower(split_part(v_nombre, ' ', 1)) || '.' || lower(split_part(v_apellido, ' ', 1)) || i || '@cba.edu';

        INSERT INTO docente (ci, nombres, apellidos, email, password, zona, calle, numero, telefono, fecha_comienzo_laboral, nivel_certificacion, especialidad)
        VALUES (
            v_ci, 
            v_nombre, 
            v_apellido, 
            v_email, 
            '$2b$10$DocentePassSecureHash', 
            v_zona, 
            'Calle Secundaria', 
            (1 + floor(random() * 99))::varchar, 
            (70000000 + floor(random() * 9000000))::varchar,
            CURRENT_DATE - (30 * floor(random() * 120))::int, 
            certificaciones[1 + floor(random() * array_length(certificaciones, 1))::int],
            especialidades[1 + floor(random() * array_length(especialidades, 1))::int]
        );
    END LOOP;

    FOR i IN 1..7750 LOOP
        IF i % 2 = 0 THEN
            v_nombre := nombres_masc[1 + floor(random() * array_length(nombres_masc, 1))::int];
        ELSE
            v_nombre := nombres_fem[1 + floor(random() * array_length(nombres_fem, 1))::int];
        END IF;
        v_apellido := apellidos[1 + floor(random() * array_length(apellidos, 1))::int] || ' ' || apellidos[1 + floor(random() * array_length(apellidos, 1))::int];
        v_zona := zonas[1 + floor(random() * array_length(zonas, 1))::int];
        v_ci := (6000000 + (i * 739))::varchar;
        v_email := lower(split_part(v_nombre, ' ', 1)) || '.' || lower(split_part(v_apellido, ' ', 1)) || i || '@gmail.com';

        INSERT INTO estudiante (ci, nombre, apellido, email, password, zona, calle, numero, telefono)
        VALUES (
            v_ci, 
            v_nombre, 
            v_apellido, 
            v_email, 
            '$2b$10$EstudiantePass123Hash', 
            v_zona, 
            'Pasaje F', 
            (1 + floor(random() * 200))::varchar, 
            (60000000 + floor(random() * 19000000))::varchar
        );
    END LOOP;

END $$;













DO $$
DECLARE
    sedes VARCHAR[] := ARRAY['Federico Suazo', 'Casa Central', 'El Alto'];
    
    v_sede VARCHAR;
    v_pizarra VARCHAR;
    v_rand_pizarra DECIMAL;
    i INT;
    j INT;
	v_limite_aulas INT;
BEGIN
    -- Limpiamos inserciones previas de prueba para evitar conflictos
    TRUNCATE TABLE aula RESTART IDENTITY CASCADE;

    -- Iteramos a través de cada una de las 3 sucursales
    FOR i IN 1..array_length(sedes, 1) LOOP
        v_sede := sedes[i];
		v_limite_aulas := 6 + floor(random() * 5)::int;

        -- 1. Insertar 6 aulas correlativas en el rango de los 100 (del 101 al 106)
        FOR j IN 1..v_limite_aulas LOOP
            v_rand_pizarra := random();
            
            IF v_rand_pizarra < 0.70 THEN
                v_pizarra := 'De Marcador';   -- 70% de probabilidad
            ELSIF v_rand_pizarra < 0.90 THEN
                v_pizarra := 'Digital';       -- 20% de probabilidad
            ELSE
                v_pizarra := 'De Tiza';        -- 10% de probabilidad
            END IF;

            INSERT INTO aula (
                codigo_aula, 
                capacidad_maxima, 
                tipo_pizarra, 
                tiene_proyector, 
                tiene_computadora, 
                ubicacion_sede
            )
            VALUES (
                'A-' || (100 + j)::varchar,
                (10 + floor(random() * 11))::int, -- Capacidad aleatoria entre 10 y 20
                v_pizarra,
                (random() > 0.25),                -- 75% de probabilidad de ser TRUE
                (random() > 0.25),                -- 75% de probabilidad de ser TRUE
                v_sede                            -- Insertado correctamente aquí
            );
        END LOOP;

        -- 2. Insertar 4 aulas correlativas en el rango de los 200 (del 201 al 204)
        FOR j IN 1..4 LOOP
            v_rand_pizarra := random();
            
            IF v_rand_pizarra < 0.70 THEN
                v_pizarra := 'De Marcador';   -- 70% de probabilidad
            ELSIF v_rand_pizarra < 0.90 THEN
                v_pizarra := 'Digital';       -- 20% de probabilidad
            ELSE
                v_pizarra := 'De Tiza';        -- 10% de probabilidad
            END IF;

            INSERT INTO aula (
                codigo_aula, 
                capacidad_maxima, 
                tipo_pizarra, 
                tiene_proyector, 
                tiene_computadora, 
                ubicacion_sede
            )
            VALUES (
                'A-' || (200 + j)::varchar,
                (10 + floor(random() * 11))::int,
                v_pizarra,
                (random() > 0.25),                -- 75% de probabilidad de ser TRUE
                (random() > 0.25),                -- 75% de probabilidad de ser TRUE
                v_sede
            );
        END LOOP;

    END LOOP;
END $$;













DO $$
DECLARE
    ninos VARCHAR[] := ARRAY['BK1','BK2','BK3','BK4','BK5','BK6','IK1','IK2','IK3','IK4','IK5','IK6','CK1','CK2','CK3','CK4','CK5','CK6'];
    teens VARCHAR[] := ARRAY['BT1','BT2','BT3','BT4','BT5','BT6','IT1','IT2','IT3','IT4','IT5','IT6','CT1','CT2','CT3','CT4','CT5','CT6'];
    adult VARCHAR[] := ARRAY['TNF1','TNF2','TNF3','TN1-1','TN1-2','TN1-3','TN2-1','TN2-2','TN2-3','TN3-1','TN3-2','TN3-3','SUM1-1','SUM1-2','SUM1-3','SUM2-1','SUM2-2','SUM2-3'];
    
    i INT;
    v_id_nivel INT;
BEGIN
    INSERT INTO programa (nombre) VALUES ('Niños'), ('Adolescentes'), ('Adultos');
    INSERT INTO nivel (nombre) VALUES ('Básico'), ('Intermedio'), ('Consolidación'), ('Avanzado');
    INSERT INTO tipo_modulo (nombre) VALUES ('Normal 2 meses'), ('Acelerado 1 mes');

    FOR i IN 1..18 LOOP
        IF i <= 6 THEN v_id_nivel := 1; ELSIF i <= 12 THEN v_id_nivel := 2; ELSE v_id_nivel := 3; END IF;
        INSERT INTO nombre_modulo (nombre, id_nivel, id_programa) VALUES (ninos[i], v_id_nivel, 1);
    END LOOP;

    FOR i IN 1..18 LOOP
        IF i <= 6 THEN v_id_nivel := 1; ELSIF i <= 12 THEN v_id_nivel := 2; ELSE v_id_nivel := 3; END IF;
        INSERT INTO nombre_modulo (nombre, id_nivel, id_programa) VALUES (teens[i], v_id_nivel, 2);
    END LOOP;

    FOR i IN 1..18 LOOP
        IF i <= 6 THEN v_id_nivel := 1; ELSIF i <= 12 THEN v_id_nivel := 2; ELSE v_id_nivel := 4; END IF;
        INSERT INTO nombre_modulo (nombre, id_nivel, id_programa) VALUES (adult[i], v_id_nivel, 3);
    END LOOP;

    UPDATE nombre_modulo SET id_siguiente = id_nombre + 1 
    WHERE id_nombre NOT IN (18, 36, 54);

END $$;

DO $$
DECLARE
    v_fecha_actual DATE;
    v_fecha_fin DATE := '2026-01-01'::DATE;
    v_mes INT;
    
    s INT;
    c INT; 
BEGIN
    TRUNCATE TABLE modulo RESTART IDENTITY CASCADE;

    FOR s IN 1..3 LOOP

        FOR c IN 1..54 LOOP
            
            v_fecha_actual := '2024-01-01'::DATE;

            WHILE v_fecha_actual <= v_fecha_fin LOOP
                v_mes := EXTRACT(MONTH FROM v_fecha_actual)::INT;

                IF v_mes IN (1, 7, 12) OR v_mes = 6 THEN
                    INSERT INTO modulo (id_nombre, paralelo, id_tipo, fecha_inicio)
                    VALUES (c, 'Paralelo C', 2, v_fecha_actual);
                
                ELSIF v_mes IN (2, 4, 8, 10) THEN
                    INSERT INTO modulo (id_nombre, paralelo, id_tipo, fecha_inicio)
                    VALUES (c, 'Paralelo A', 1, v_fecha_actual);
                    
                    INSERT INTO modulo (id_nombre, paralelo, id_tipo, fecha_inicio)
                    VALUES (c, 'Paralelo C', 2, v_fecha_actual);
                
                ELSIF v_mes IN (3, 5, 9, 11) THEN
                    INSERT INTO modulo (id_nombre, paralelo, id_tipo, fecha_inicio)
                    VALUES (c, 'Paralelo C', 2, v_fecha_actual);
                END IF;

                v_fecha_actual := v_fecha_actual + INTERVAL '1 month';
            END LOOP;
        END LOOP;
    END LOOP;
END $$;








---
DO $$
DECLARE
    rec_est RECORD;
    v_curr_id_nombre INT;
    v_id_modulo INT;
    v_tipo_modulo INT;
    v_fecha_modulo DATE;
    v_fecha_actual DATE;
    v_id_inscripcion INT;
    
    -- Variables lógicas de estudiante
    v_reprobo_anterior BOOLEAN;
    v_abandono BOOLEAN;
    v_prob_abandono DECIMAL;
    v_calidad_aula_mala BOOLEAN;
    
    -- Variables financieras
    v_beca_pct INT;
    v_monto_final DECIMAL;
    
    -- Variables académicas
    v_writing DECIMAL(5,2); 
    v_grammar DECIMAL(5,2); 
    v_vocab DECIMAL(5,2); 
    v_list DECIMAL(5,2); 
    v_speak DECIMAL(5,2);
    v_exam_score DECIMAL(5,2);
    v_nota_avg DECIMAL(5,2);
BEGIN
    -- 1. Recorremos a TODOS los estudiantes de la base de datos
    FOR rec_est IN SELECT id_estudiante FROM estudiante LOOP
        
        -- Asignamos un programa inicial aleatorio: 1 (Niños), 19 (Adolescentes), 37 (Adultos)
        v_curr_id_nombre := (ARRAY[1, 19, 37])[1 + floor(random() * 3)::int];
        v_reprobo_anterior := FALSE;
        v_abandono := FALSE;

        -- Iniciamos su Reloj Virtual en la fecha del primer módulo abierto de ese nivel
        SELECT MIN(fecha_inicio) INTO v_fecha_actual
        FROM modulo
        WHERE id_nombre = v_curr_id_nombre;

        IF v_fecha_actual IS NULL THEN CONTINUE; END IF;

        -- 2. Ciclo de vida académico del estudiante
        WHILE v_curr_id_nombre IS NOT NULL AND NOT v_abandono LOOP
            
            -- Buscar el siguiente módulo cronológico disponible que tenga cupo (<20)
            v_id_modulo := NULL;
            SELECT m.id_modulo, m.fecha_inicio, m.id_tipo
            INTO v_id_modulo, v_fecha_modulo, v_tipo_modulo
            FROM modulo m
            LEFT JOIN inscripcion i ON m.id_modulo = i.id_modulo
            WHERE m.id_nombre = v_curr_id_nombre
              AND m.fecha_inicio >= v_fecha_actual
            GROUP BY m.id_modulo, m.fecha_inicio, m.id_tipo
            HAVING COUNT(i.id_inscripcion) < 20
            ORDER BY m.fecha_inicio ASC
            LIMIT 1;

            -- Si la base de datos se quedó sin módulos futuros, termina la simulación para él
            IF v_id_modulo IS NULL THEN EXIT; END IF;

            -- Sincronizamos su reloj con el inicio real de clases
            v_fecha_actual := v_fecha_modulo;

            -- 3. Calcular calidad del aula asignada a este módulo
            SELECT COALESCE(
                (a.capacidad_maxima > 20 OR NOT a.tiene_proyector OR NOT a.tiene_computadora OR a.tipo_pizarra = 'De Tiza'), 
                FALSE
            ) INTO v_calidad_aula_mala
            FROM asignacion_academica aa
            JOIN aula a ON aa.id_aula = a.id_aula
            WHERE aa.id_modulo = v_id_modulo
            LIMIT 1;

            IF v_calidad_aula_mala IS NULL THEN v_calidad_aula_mala := FALSE; END IF;

            -- 4. Cálculo estricto de Becas (1% para 50%, 2% para 20%)
            v_beca_pct := CASE 
                WHEN random() < 0.01 THEN 50
                WHEN random() < 0.03 THEN 20 
                ELSE 0 
            END;
            v_monto_final := 850 * (1 - (v_beca_pct / 100.0));

            -- 5. Efectuar Inscripción
            INSERT INTO inscripcion (id_estudiante, id_modulo, fecha_inscripcion, beca)
            VALUES (rec_est.id_estudiante, v_id_modulo, v_fecha_actual, v_beca_pct)
            RETURNING id_inscripcion INTO v_id_inscripcion;

            -- 6. Efectuar Pago el mismo día del inicio
            INSERT INTO pago (id_inscripcion, id_personal, fecha_pago, monto, metodo_pago, tipo_pago, estado)
            VALUES (
                v_id_inscripcion, 
                1 + floor(random() * 5)::int, 
                v_fecha_actual, 
                v_monto_final, 
                (ARRAY['Efectivo', 'Transferencia'])[1 + floor(random() * 2)::int], 
                'Mensualidad',
                'Pagado'
            );

            -- 7. Generar Notas para 2 exámenes
            v_nota_avg := 0;
            FOR k IN 1..2 LOOP
                -- La nota base ahora oscila entre 70 y 92. 
                -- Si el aula es mala, se restan hasta 15 puntos, empujando a muchos por debajo del 80.
                v_writing := GREATEST(60.0, LEAST(100.0, (73 + random() * 25) - CASE WHEN v_calidad_aula_mala THEN random() * 12 ELSE 0 END));
                v_grammar := GREATEST(60.0, LEAST(100.0, (73 + random() * 25) - CASE WHEN v_calidad_aula_mala THEN random() * 12 ELSE 0 END));
                v_vocab   := GREATEST(60.0, LEAST(100.0, (73 + random() * 25) - CASE WHEN v_calidad_aula_mala THEN random() * 12 ELSE 0 END));
                v_list    := GREATEST(60.0, LEAST(100.0, (73 + random() * 25) - CASE WHEN v_calidad_aula_mala THEN random() * 12 ELSE 0 END));
                v_speak   := GREATEST(60.0, LEAST(100.0, (73 + random() * 25) - CASE WHEN v_calidad_aula_mala THEN random() * 12 ELSE 0 END));
                
                v_exam_score := (v_writing + v_grammar + v_vocab + v_list + v_speak) / 5;
                v_nota_avg := v_nota_avg + v_exam_score;
                
                INSERT INTO nota (id_inscripcion, n_examen, writing, grammar, vocabulary, listening, speaking)
                VALUES (v_id_inscripcion, k, v_writing, v_grammar, v_vocab, v_list, v_speak);
            END LOOP;
            
            v_nota_avg := v_nota_avg / 2;

            -- 8. Avanzar el reloj según el tipo de curso
            -- Si asumimos IDs: 1=Normal(2m), 2=Acelerado(1m), 3=Sábados(2m)
            IF v_tipo_modulo IN (1, 3) THEN
                v_fecha_actual := v_fecha_actual + INTERVAL '2 months';
            ELSE
                v_fecha_actual := v_fecha_actual + INTERVAL '1 month';
            END IF;

            -- 9. Lógica de Avance o Reprobación
            IF v_nota_avg < 80 THEN
                v_reprobo_anterior := TRUE;
                -- Al reprobar, v_curr_id_nombre NO CAMBIA.
                -- Como el reloj virtual ya avanzó, el próximo bucle buscará 
                -- una nueva instancia futura de este mismo nivel.
            ELSE
                v_reprobo_anterior := FALSE;
                -- Al aprobar, usamos tu Lista Enlazada para pasar al siguiente nivel
                SELECT id_siguiente INTO v_curr_id_nombre 
                FROM nombre_modulo WHERE id_nombre = v_curr_id_nombre;
            END IF;

            -- 10. Lógica de Deserción Post-Módulo
            -- Aquí decide si volverá a inscribirse o dejará el instituto
            v_prob_abandono := CASE WHEN v_reprobo_anterior THEN 0.60 ELSE 0.40 END;
            
            IF random() < v_prob_abandono THEN
                v_abandono := TRUE;
            END IF;

        END LOOP;
    END LOOP;
END $$;

























DO $$
BEGIN
INSERT INTO libro (titulo, autores, isbn, tipo, precio_venta, stock) VALUES
-- Libros de Niños (Módulos 1 al 18)
('Basic Kids 1', 'CBA Press', 'ISBN-K-01', 'Físico', 220.00, 5000),
('Basic Kids 2', 'CBA Press', 'ISBN-K-02', 'Físico', 220.00, 5000),
('Intermediate Kids 1', 'CBA Press', 'ISBN-K-03', 'Físico', 230.00, 5000),
('Intermediate Kids 2', 'CBA Press', 'ISBN-K-04', 'Físico', 230.00, 5000),
('Consolidation Kids 1', 'CBA Press', 'ISBN-K-05', 'Físico', 250.00, 5000),
('Consolidation Kids 2', 'CBA Press', 'ISBN-K-06', 'Físico', 250.00, 5000),

-- Libros de Adolescentes (Módulos 19 al 36)
('Basic Teens 1', 'CBA Press', 'ISBN-T-01', 'Físico', 240.00, 5000),
('Basic Teens 2', 'CBA Press', 'ISBN-T-02', 'Físico', 240.00, 5000),
('Intermediate Teens 1', 'CBA Press', 'ISBN-T-03', 'Físico', 260.00, 5000),
('Intermediate Teens 2', 'CBA Press', 'ISBN-T-04', 'Físico', 260.00, 5000),
('Consolidation Teens 1', 'CBA Press', 'ISBN-T-05', 'Físico', 280.00, 5000),
('Consolidation Teens 2', 'CBA Press', 'ISBN-T-06', 'Físico', 280.00, 5000),

-- Libros de Adultos (Módulos 37 al 54)
('Top Notch Fundamentals', 'Pearson', 'ISBN-A-01', 'Físico', 300.00, 5000),
('Top Notch 1', 'Pearson', 'ISBN-A-02', 'Físico', 300.00, 5000),
('Top Notch 2', 'Pearson', 'ISBN-A-03', 'Físico', 310.00, 5000),
('Top Notch 3', 'Pearson', 'ISBN-A-04', 'Físico', 310.00, 5000),
('Summit 1', 'Pearson', 'ISBN-A-05', 'Físico', 350.00, 5000),
('Summit 2', 'Pearson', 'ISBN-A-06', 'Físico', 350.00, 5000)
ON CONFLICT (id_libro) DO NOTHING;

INSERT INTO transaccion_libro (id_estudiante, id_libro, id_personal, fecha_transaccion, tipo_transaccion, nro_recibo, precio)
SELECT
    compra.id_estudiante,
    compra.id_libro,
    -- Asignamos aleatoriamente la venta a uno de tus 5 empleados administrativos
    floor(random() * 5) + 1 AS id_personal, 
    compra.fecha_transaccion,
    'Compra' AS tipo_transaccion,
    -- Generamos un número de recibo profesional usando el ID del alumno y del libro
    'REC-' || lpad(compra.id_estudiante::text, 5, '0') || '-' || lpad(compra.id_libro::text, 2, '0') AS nro_recibo,
    l.precio_venta
FROM (
    -- Subconsulta que busca la primera vez que un alumno pisa un módulo correspondiente a un libro
    SELECT
        i.id_estudiante,
        ((m.id_nombre - 1) / 3) + 1 AS id_libro,
        MIN(m.fecha_inicio) AS fecha_transaccion
    FROM inscripcion i
    JOIN modulo m ON i.id_modulo = m.id_modulo
    GROUP BY i.id_estudiante, ((m.id_nombre - 1) / 3) + 1
) AS compra
JOIN libro l ON compra.id_libro = l.id_libro;
END $$;





DO $$
BEGIN
    -- ==============================================================================
    -- 1. POBLAR NUEVOS MATERIALES EXTRAS (Dejamos que SERIAL asigne el id_libro)
    -- ==============================================================================
    INSERT INTO libro (titulo, autores, isbn, tipo, precio_venta, stock) VALUES
    ('Advanced Grammar in Use', 'Martin Hewings', 'ISBN-EXT-01', 'Libro de Apoyo', 150.00, 50),
    ('English Phrasal Verbs in Use', 'Michael McCarthy', 'ISBN-EXT-02', 'Libro de Apoyo', 120.00, 30),
    ('TOEFL iBT Prep Guide', 'Kaplan', 'ISBN-EXT-03', 'Preparación', 200.00, 20),
    ('Short Stories in English for Beginners', 'Olly Richards', 'ISBN-EXT-04', 'Lectura', 80.00, 100),
    ('The Old Man and the Sea (Adapted)', 'Ernest Hemingway', 'ISBN-EXT-05', 'Lectura', 60.00, 100),
    ('1984 (Adapted Level 4)', 'George Orwell', 'ISBN-EXT-06', 'Lectura', 75.00, 80),
    ('Irregular Verbs Study Sheet', 'CBA Press', 'ISBN-EXT-07', 'Folleto', 15.00, 500),
    ('Idioms and Collocations Cheat Sheet', 'CBA Press', 'ISBN-EXT-08', 'Folleto', 15.00, 500),
    ('Oxford Advanced Learner''s Dictionary', 'Oxford', 'ISBN-EXT-09', 'Diccionario', 250.00, 25),
    ('Business English Vocabulary', 'Collins', 'ISBN-EXT-10', 'Libro de Apoyo', 180.00, 40);

    INSERT INTO transaccion_libro (id_estudiante, id_libro, id_personal, fecha_transaccion, tipo_transaccion, nro_recibo, precio)
    SELECT 
        p.id_estudiante,
        (SELECT id_libro FROM libro WHERE tipo IN ('Libro de Apoyo', 'Lectura', 'Folleto', 'Diccionario', 'Preparación') ORDER BY random() LIMIT 1) AS id_libro,
        1 + floor(random() * 5)::int AS id_personal,

        p.fecha_inscripcion + (floor(random() * 10))::int AS fecha_transaccion,
        'Préstamo' AS tipo_transaccion,

        'PRES-' || lpad(p.id_estudiante::text, 5, '0') || '-' || floor(random() * 9999)::text AS nro_recibo,
        0.00 AS precio 
    FROM (

        WITH EstudiantesLectores AS (
            SELECT id_estudiante 
            FROM estudiante 
            WHERE random() < 0.05
        )
        SELECT el.id_estudiante, i.fecha_inscripcion
        FROM EstudiantesLectores el
        JOIN inscripcion i ON el.id_estudiante = i.id_estudiante
        WHERE random() < 0.15 
    ) p;

END $$;









TRUNCATE asignacion_academica RESTART IDENTITY CASCADE;

WITH ModuloScores AS (
    -- 1. Calculamos la nota promedio de cada módulo y lo asignamos a un Tier (1 a 5)
    SELECT 
        m.id_modulo,
        COALESCE(AVG((n.writing + n.grammar + n.vocabulary + n.listening + n.speaking) / 5.0), 0) AS nota_promedio,
        NTILE(5) OVER (ORDER BY COALESCE(AVG((n.writing + n.grammar + n.vocabulary + n.listening + n.speaking) / 5.0), 0) ASC) AS tier
    FROM modulo m
    LEFT JOIN inscripcion i ON m.id_modulo = i.id_modulo
    LEFT JOIN nota n ON i.id_inscripcion = n.id_inscripcion
    GROUP BY m.id_modulo
),
AulaScores AS (
    -- 2. Calificamos las aulas por su infraestructura y les asignamos un Tier (1 a 5)
    SELECT 
        id_aula,
        (CASE WHEN tiene_proyector THEN 5 ELSE 0 END + 
         CASE WHEN tiene_computadora THEN 5 ELSE 0 END +
         CASE WHEN tipo_pizarra <> 'De Tiza' THEN 2 ELSE 0 END +
         (capacidad_maxima * 0.1)) AS score_aula,
        NTILE(5) OVER (ORDER BY (CASE WHEN tiene_proyector THEN 5 ELSE 0 END + CASE WHEN tiene_computadora THEN 5 ELSE 0 END + CASE WHEN tipo_pizarra <> 'De Tiza' THEN 2 ELSE 0 END + (capacidad_maxima * 0.1)) ASC) AS tier
    FROM aula
),
DocenteScores AS (
    -- 3. Calificamos a los docentes según su certificación y les asignamos un Tier (1 a 5)
    SELECT 
        id_docente,
        CASE nivel_certificacion
            WHEN 'CELTA' THEN 5
            WHEN 'TESOL' THEN 5
            WHEN 'Cambridge CAE' THEN 4
            WHEN 'TOEFL iBT' THEN 3
            ELSE 1
        END AS score_docente,
        NTILE(5) OVER (ORDER BY CASE nivel_certificacion WHEN 'CELTA' THEN 5 WHEN 'TESOL' THEN 5 WHEN 'Cambridge CAE' THEN 4 WHEN 'TOEFL iBT' THEN 3 ELSE 1 END ASC) AS tier
    FROM docente
    WHERE id_docente <= 30 -- Limitado a los primeros 30 docentes como indicaste
)
-- 4. Inserción Masiva con Emparejamiento Aleatorio por Tier
INSERT INTO asignacion_academica (id_modulo, id_docente, id_aula)
SELECT 
    ms.id_modulo,
    d.id_docente,
    a.id_aula
FROM ModuloScores ms
-- LATERAL JOIN nos permite buscar 1 aula y 1 docente AL AZAR, pero obligando a que sean del mismo Tier del módulo
CROSS JOIN LATERAL (
    SELECT id_aula 
    FROM AulaScores 
    WHERE tier = ms.tier 
    ORDER BY random() 
    LIMIT 1
) a
CROSS JOIN LATERAL (
    SELECT id_docente 
    FROM DocenteScores 
    WHERE tier = ms.tier 
    ORDER BY random() 
    LIMIT 1
) d;




CREATE OR REPLACE PROCEDURE schema_dwh.sp_limpiar_dwh(limpiar_tiempo BOOLEAN DEFAULT FALSE)
LANGUAGE plpgsql
AS $$
BEGIN
    -- 1. Truncamos las dimensiones. 
    -- El comando CASCADE automáticamente vaciará las tablas de hechos 
    -- (finanzas, rendimiento, material, etc.) porque dependen de estas dimensiones.
    TRUNCATE TABLE 
        schema_dwh.dim_estudiante,
        schema_dwh.dim_docente,
        schema_dwh.dim_modulo,
        schema_dwh.dim_aula,
        schema_dwh.dim_personal,
        schema_dwh.dim_libro
    RESTART IDENTITY CASCADE;

    -- 2. Tablas de hechos sin relaciones foráneas estrictas o generadas externamente.
    -- Las incluimos por seguridad para asegurar un borrado total.
    TRUNCATE TABLE 
        schema_dwh.hechos_prediccion_avance_rf,
        schema_dwh.hechos_operaciones_academicas
    RESTART IDENTITY CASCADE;

    -- 3. Limpieza condicional de la dimensión de tiempo
    IF limpiar_tiempo THEN
        TRUNCATE TABLE schema_dwh.dim_tiempo RESTART IDENTITY CASCADE;
    END IF;

    COMMIT;
END;
$$;