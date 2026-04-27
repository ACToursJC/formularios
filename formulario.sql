-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 27-04-2026 a las 21:45:56
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `formulario`
--

DELIMITER $$
--
-- Procedimientos
--
CREATE DEFINER=`root`@`localhost` PROCEDURE `USP_FIC_Guardar_Valor_Campo` (IN `p_co_ficha` INT, IN `p_co_campo` INT, IN `p_valor` TEXT)   BEGIN
    INSERT INTO FIC_Ficha_Valor (co_ficha, co_campo, de_valor_texto)
    VALUES (p_co_ficha, p_co_campo, p_valor)
    ON DUPLICATE KEY UPDATE de_valor_texto = p_valor;
END$$

CREATE DEFINER=`root`@`localhost` PROCEDURE `USP_FOR_Obtener_Estructura_Form` (IN `p_co_formulario` INT)   BEGIN
    -- CAMPOS: Incluimos nu_ancho
    SELECT 
        c.co_campo, 
        c.de_label, 
        t.de_tipo_control, 
        c.de_placeholder, 
        e.nu_orden, 
        e.fg_permanente, 
        c.fg_obligatorio,
        c.co_categoria,
        c.de_api_fuente, 
        c.de_api_filtro,
        c.de_json_valor, 
        c.de_json_etiqueta,
        IFNULL(e.nu_ancho, 12) AS nu_ancho, -- <--- ESTO ES VITAL
        f.co_categoria AS co_categoria_formulario
    FROM `FOR_Formulario_Estructura` AS e
    INNER JOIN `FOR_Campo` AS c ON e.co_campo = c.co_campo
    INNER JOIN `FOR_Tipo_Control` AS t ON c.co_tipo_control = t.co_tipo_control
    INNER JOIN `FOR_Formulario` AS f ON e.co_formulario = f.co_formulario
    WHERE e.co_formulario = p_co_formulario
    ORDER BY e.nu_orden;

    -- OPCIONES
    SELECT o.* 
    FROM `FOR_Campo_Opcion` AS o
    INNER JOIN `FOR_Formulario_Estructura` AS e ON o.co_campo = e.co_campo
    WHERE e.co_formulario = p_co_formulario
    ORDER BY o.nu_orden;
    
    -- CATEGORÍA
    SELECT co_categoria FROM `FOR_Formulario` WHERE co_formulario = p_co_formulario;
END$$

DELIMITER ;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `fic_ficha_dinamica`
--

CREATE TABLE `fic_ficha_dinamica` (
  `co_ficha` int(11) NOT NULL,
  `co_cia` char(2) DEFAULT NULL,
  `co_formulario` int(11) DEFAULT NULL,
  `fe_registro` datetime DEFAULT current_timestamp(),
  `co_usuario_red` varchar(50) DEFAULT NULL,
  `de_trello_board_id` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `fic_ficha_dinamica`
--

INSERT INTO `fic_ficha_dinamica` (`co_ficha`, `co_cia`, `co_formulario`, `fe_registro`, `co_usuario_red`, `de_trello_board_id`) VALUES
(1, '01', 3, '2026-04-24 18:02:17', 'ADMIN_USER', NULL);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `fic_ficha_valor`
--

CREATE TABLE `fic_ficha_valor` (
  `co_ficha` int(11) NOT NULL,
  `co_campo` int(11) NOT NULL,
  `de_valor_texto` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `fic_ficha_valor`
--

INSERT INTO `fic_ficha_valor` (`co_ficha`, `co_campo`, `de_valor_texto`) VALUES
(1, 1, 'COMPAÑIA 1');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `for_campo`
--

CREATE TABLE `for_campo` (
  `co_campo` int(11) NOT NULL,
  `de_label` varchar(255) NOT NULL,
  `co_tipo_control` int(11) DEFAULT NULL,
  `fg_obligatorio` tinyint(1) DEFAULT 0,
  `de_placeholder` varchar(255) DEFAULT NULL,
  `fe_creacion` datetime DEFAULT current_timestamp(),
  `de_api_fuente` varchar(255) DEFAULT NULL,
  `de_api_filtro` varchar(10) DEFAULT NULL,
  `de_json_valor` varchar(100) DEFAULT NULL,
  `de_json_etiqueta` varchar(100) DEFAULT NULL,
  `co_categoria` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `for_campo`
--

INSERT INTO `for_campo` (`co_campo`, `de_label`, `co_tipo_control`, `fg_obligatorio`, `de_placeholder`, `fe_creacion`, `de_api_fuente`, `de_api_filtro`, `de_json_valor`, `de_json_etiqueta`, `co_categoria`) VALUES
(1, 'Nombre de la Compañía', 1, 1, NULL, '2026-04-24 14:35:49', NULL, NULL, NULL, NULL, 1),
(2, 'Rubro / A qué se dedica', 1, 0, NULL, '2026-04-24 14:35:49', NULL, NULL, NULL, NULL, 1),
(3, 'Persona de Contacto', 1, 0, NULL, '2026-04-24 14:35:49', NULL, NULL, NULL, NULL, 1),
(33, 'Requieren alguna interfase entre la OBT y su ERP?', 2, 0, NULL, '2026-04-24 16:47:31', NULL, NULL, NULL, NULL, 1),
(35, 'Productos requeridos', 3, 0, NULL, '2026-04-24 16:54:31', NULL, NULL, NULL, NULL, 1),
(38, 'Cuentan con tarjeta de crédito BTA para el pago de boletos aéreos?', 2, 0, NULL, '2026-04-24 17:01:56', NULL, NULL, NULL, NULL, 1),
(40, 'Tipo de Tarifas que requieren', 3, 0, NULL, '2026-04-24 17:04:33', NULL, NULL, NULL, NULL, 1),
(41, 'Tienen aerolíneas preferentes?', 2, 0, NULL, '2026-04-24 17:05:21', NULL, NULL, NULL, NULL, 1),
(43, 'Realizan muchos cambios desde la reserva hasta la fecha del viaje?', 2, 0, NULL, '2026-04-24 17:06:33', NULL, NULL, NULL, NULL, 1),
(44, 'Les interesaría usar tarifas del NDC', 2, 0, NULL, '2026-04-24 17:09:40', NULL, NULL, NULL, NULL, 1),
(45, 'Cuentan con una política definida de viajes?', 2, 0, NULL, '2026-04-24 17:10:21', NULL, NULL, NULL, NULL, 1),
(46, 'Volumen de compra de boletos aéreos por mes ó año nacionales', 6, 0, NULL, '2026-04-24 17:11:10', NULL, NULL, NULL, NULL, 1),
(48, 'Cuentan con tarjeta de crédito BTA para el pago de boletos aéreos?', 2, 0, NULL, '2026-04-24 17:19:29', NULL, NULL, NULL, NULL, 1),
(49, 'Cuáles son las principales líneas aéreas que utilizan', 1, 0, NULL, '2026-04-24 17:20:04', NULL, NULL, NULL, NULL, 1),
(50, 'Cuéntan con acuerdos corporativos con alguna línea aérea?', 2, 0, NULL, '2026-04-24 17:20:47', NULL, NULL, NULL, NULL, 1),
(51, 'Cuál o Cuáles?', 1, 0, NULL, '2026-04-24 17:21:18', NULL, NULL, NULL, NULL, 1),
(52, 'Volumen de compra de boletos aéreos por mes ó año nacional', 7, 0, NULL, '2026-04-24 17:37:05', NULL, NULL, NULL, NULL, 1),
(54, 'Nacional', 7, 0, NULL, '2026-04-27 11:51:52', 'https://actoursapps.com.pe:3005/ciudades-ruta', 'N', 'co_ciudad', 'de_ciudad', 2);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `for_campo_opcion`
--

CREATE TABLE `for_campo_opcion` (
  `co_opcion` int(11) NOT NULL,
  `co_campo` int(11) DEFAULT NULL,
  `de_valor` varchar(255) NOT NULL,
  `de_etiqueta` varchar(255) NOT NULL,
  `nu_orden` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `for_campo_opcion`
--

INSERT INTO `for_campo_opcion` (`co_opcion`, `co_campo`, `de_valor`, `de_etiqueta`, `nu_orden`) VALUES
(21, 33, '1', 'Si', 1),
(22, 33, '0', 'No', 2),
(25, 35, '1', 'Boletos Aéreos Nacionales', 1),
(26, 35, '1', 'Boletos Aéreos Internacionales', 2),
(27, 35, '1', 'Transporte Terrestre', 3),
(28, 35, '1', 'Alojamiento', 4),
(29, 35, '1', 'Alquiler de Autos', 5),
(30, 35, '1', 'Traslados', 6),
(31, 35, '1', 'Tarjetas de Asistencia al Viajero', 7),
(32, 38, '1', 'Si', 1),
(33, 38, '0', 'No', 2),
(38, 40, '1', 'BÁSICA', 1),
(39, 40, '2', 'LIGHT', 2),
(40, 40, '3', 'FULL', 3),
(41, 40, '4', 'EJECUTIVA', 4),
(42, 41, '1', 'Si', 1),
(43, 41, '0', 'No', 2),
(44, 43, '1', 'Si', 1),
(45, 43, '0', 'No', 2),
(46, 44, '1', 'Si', 1),
(47, 44, '0', 'No', 2),
(48, 45, '1', 'Si', 1),
(49, 45, '0', 'No', 2),
(50, 48, '1', 'Si', 1),
(51, 48, '0', 'No', 2),
(52, 50, '1', 'Si', 1),
(53, 50, '0', 'No', 2);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `for_categoria`
--

CREATE TABLE `for_categoria` (
  `co_categoria` int(11) NOT NULL,
  `de_categoria` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `for_categoria`
--

INSERT INTO `for_categoria` (`co_categoria`, `de_categoria`) VALUES
(1, 'Prospecto'),
(2, 'Cotización'),
(3, 'General');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `for_formulario`
--

CREATE TABLE `for_formulario` (
  `co_formulario` int(11) NOT NULL,
  `de_nombre` varchar(100) DEFAULT NULL,
  `de_descripcion` varchar(500) DEFAULT NULL,
  `fg_activo` tinyint(1) DEFAULT 1,
  `co_categoria` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `for_formulario`
--

INSERT INTO `for_formulario` (`co_formulario`, `de_nombre`, `de_descripcion`, `fg_activo`, `co_categoria`) VALUES
(1, 'FICHA CLIENTE V2', 'Formulario dinámico de captación de leads', 1, 2),
(3, 'Prospecto', '', 1, 1),
(4, 'Pros', '', 1, 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `for_formulario_estructura`
--

CREATE TABLE `for_formulario_estructura` (
  `co_formulario` int(11) NOT NULL,
  `co_campo` int(11) NOT NULL,
  `nu_orden` int(11) DEFAULT NULL,
  `fg_permanente` tinyint(1) DEFAULT 1,
  `nu_ancho` int(11) DEFAULT 12
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `for_formulario_estructura`
--

INSERT INTO `for_formulario_estructura` (`co_formulario`, `co_campo`, `nu_orden`, `fg_permanente`, `nu_ancho`) VALUES
(1, 2, 2, 1, 12),
(1, 3, 3, 1, 12),
(1, 54, 4, 1, 12),
(3, 1, 1, 1, 4),
(3, 2, 2, 0, 4),
(3, 3, 3, 0, 4),
(3, 49, 4, 0, 6),
(3, 51, 5, 0, 6),
(4, 2, 2, 1, 12),
(4, 3, 3, 1, 12),
(4, 33, 7, 1, 12),
(4, 35, 8, 1, 12),
(4, 38, 11, 1, 12),
(4, 40, 13, 1, 12),
(4, 41, 14, 1, 12),
(4, 43, 16, 1, 12),
(4, 44, 17, 1, 12),
(4, 45, 18, 1, 12),
(4, 48, 21, 1, 12),
(4, 49, 22, 1, 12),
(4, 50, 23, 1, 12),
(4, 51, 24, 1, 12),
(4, 52, 19, 1, 12);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `for_tipo_control`
--

CREATE TABLE `for_tipo_control` (
  `co_tipo_control` int(11) NOT NULL,
  `de_tipo_control` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `for_tipo_control`
--

INSERT INTO `for_tipo_control` (`co_tipo_control`, `de_tipo_control`) VALUES
(1, 'TEXT'),
(2, 'RADIO'),
(3, 'CHECKBOX_GROUP'),
(4, 'TEXTAREA'),
(5, 'SELECT'),
(6, 'NUMBER'),
(7, 'CHIPS');

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `fic_ficha_dinamica`
--
ALTER TABLE `fic_ficha_dinamica`
  ADD PRIMARY KEY (`co_ficha`),
  ADD KEY `co_formulario` (`co_formulario`);

--
-- Indices de la tabla `fic_ficha_valor`
--
ALTER TABLE `fic_ficha_valor`
  ADD PRIMARY KEY (`co_ficha`,`co_campo`),
  ADD KEY `co_campo` (`co_campo`);

--
-- Indices de la tabla `for_campo`
--
ALTER TABLE `for_campo`
  ADD PRIMARY KEY (`co_campo`),
  ADD KEY `co_tipo_control` (`co_tipo_control`),
  ADD KEY `fk_campo_categoria` (`co_categoria`);

--
-- Indices de la tabla `for_campo_opcion`
--
ALTER TABLE `for_campo_opcion`
  ADD PRIMARY KEY (`co_opcion`),
  ADD KEY `co_campo` (`co_campo`);

--
-- Indices de la tabla `for_categoria`
--
ALTER TABLE `for_categoria`
  ADD PRIMARY KEY (`co_categoria`);

--
-- Indices de la tabla `for_formulario`
--
ALTER TABLE `for_formulario`
  ADD PRIMARY KEY (`co_formulario`),
  ADD KEY `fk_form_categoria` (`co_categoria`);

--
-- Indices de la tabla `for_formulario_estructura`
--
ALTER TABLE `for_formulario_estructura`
  ADD PRIMARY KEY (`co_formulario`,`co_campo`),
  ADD KEY `co_campo` (`co_campo`);

--
-- Indices de la tabla `for_tipo_control`
--
ALTER TABLE `for_tipo_control`
  ADD PRIMARY KEY (`co_tipo_control`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `fic_ficha_dinamica`
--
ALTER TABLE `fic_ficha_dinamica`
  MODIFY `co_ficha` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `for_campo`
--
ALTER TABLE `for_campo`
  MODIFY `co_campo` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=55;

--
-- AUTO_INCREMENT de la tabla `for_campo_opcion`
--
ALTER TABLE `for_campo_opcion`
  MODIFY `co_opcion` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=56;

--
-- AUTO_INCREMENT de la tabla `for_categoria`
--
ALTER TABLE `for_categoria`
  MODIFY `co_categoria` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de la tabla `for_formulario`
--
ALTER TABLE `for_formulario`
  MODIFY `co_formulario` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `fic_ficha_dinamica`
--
ALTER TABLE `fic_ficha_dinamica`
  ADD CONSTRAINT `fic_ficha_dinamica_ibfk_1` FOREIGN KEY (`co_formulario`) REFERENCES `for_formulario` (`co_formulario`);

--
-- Filtros para la tabla `fic_ficha_valor`
--
ALTER TABLE `fic_ficha_valor`
  ADD CONSTRAINT `fic_ficha_valor_ibfk_1` FOREIGN KEY (`co_ficha`) REFERENCES `fic_ficha_dinamica` (`co_ficha`),
  ADD CONSTRAINT `fic_ficha_valor_ibfk_2` FOREIGN KEY (`co_campo`) REFERENCES `for_campo` (`co_campo`);

--
-- Filtros para la tabla `for_campo`
--
ALTER TABLE `for_campo`
  ADD CONSTRAINT `fk_campo_categoria` FOREIGN KEY (`co_categoria`) REFERENCES `for_categoria` (`co_categoria`),
  ADD CONSTRAINT `for_campo_ibfk_1` FOREIGN KEY (`co_tipo_control`) REFERENCES `for_tipo_control` (`co_tipo_control`);

--
-- Filtros para la tabla `for_campo_opcion`
--
ALTER TABLE `for_campo_opcion`
  ADD CONSTRAINT `for_campo_opcion_ibfk_1` FOREIGN KEY (`co_campo`) REFERENCES `for_campo` (`co_campo`);

--
-- Filtros para la tabla `for_formulario`
--
ALTER TABLE `for_formulario`
  ADD CONSTRAINT `fk_form_categoria` FOREIGN KEY (`co_categoria`) REFERENCES `for_categoria` (`co_categoria`);

--
-- Filtros para la tabla `for_formulario_estructura`
--
ALTER TABLE `for_formulario_estructura`
  ADD CONSTRAINT `for_formulario_estructura_ibfk_1` FOREIGN KEY (`co_formulario`) REFERENCES `for_formulario` (`co_formulario`),
  ADD CONSTRAINT `for_formulario_estructura_ibfk_2` FOREIGN KEY (`co_campo`) REFERENCES `for_campo` (`co_campo`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
