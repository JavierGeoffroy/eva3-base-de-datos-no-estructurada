// Lista de códigos ISO 3166-1 alpha-2 (oficiales)
const ISO_3166_ALPHA2 = [
  'AF','AL','DZ','AS','AD','AO','AI','AQ','AG','AR','AM','AW','AU','AT','AZ',
  'BS','BH','BD','BB','BY','BE','BZ','BJ','BM','BT','BO','BQ','BA','BW','BV',
  'BR','IO','BN','BG','BF','BI','CV','KH','CM','CA','KY','CF','TD','CL','CN',
  'CX','CC','CO','KM','CG','CD','CK','CR','CI','HR','CU','CW','CY','CZ','DK',
  'DJ','DM','DO','EC','EG','SV','GQ','ER','EE','SZ','ET','FK','FO','FJ','FI',
  'FR','GF','PF','TF','GA','GM','GE','DE','GH','GI','GR','GL','GD','GP','GU',
  'GT','GG','GN','GW','GY','HT','HM','VA','HN','HK','HU','IS','IN','ID','IR',
  'IQ','IE','IM','IL','IT','JM','JP','JE','JO','KZ','KE','KI','KP','KR','KW',
  'KG','LA','LV','LB','LS','LR','LY','LI','LT','LU','MO','MG','MW','MY','MV',
  'ML','MT','MH','MQ','MR','MU','YT','MX','FM','MD','MC','MN','ME','MS','MA',
  'MZ','MM','NA','NR','NP','NL','NC','NZ','NI','NE','NG','NU','NF','MK','MP',
  'NO','OM','PK','PW','PS','PA','PG','PY','PE','PH','PN','PL','PT','PR','QA',
  'RE','RO','RU','RW','BL','SH','KN','LC','MF','PM','VC','WS','SM','ST','SA',
  'SN','RS','SC','SL','SG','SX','SK','SI','SB','SO','ZA','GS','SS','ES','LK',
  'SD','SR','SJ','SE','CH','SY','TW','TJ','TZ','TH','TL','TG','TK','TO','TT',
  'TN','TR','TM','TC','TV','UG','UA','AE','GB','US','UM','UY','UZ','VU','VE',
  'VN','VG','VI','WF','EH','YE','ZM','ZW'
];

/**
 * Valida el formato y dígito verificador de un RUT chileno.
 * Acepta formatos como "12345678-9" o "12.345.678-9".
 */
function validarRUT(rut) {
  if (!rut || typeof rut !== 'string') return false;

  const rutLimpio = rut.replace(/\./g, '').replace(/-/g, '').trim().toUpperCase();
  if (!/^[0-9]+[0-9K]$/.test(rutLimpio)) return false;

  const cuerpo = rutLimpio.slice(0, -1);
  const dv = rutLimpio.slice(-1);

  let suma = 0;
  let multiplicador = 2;

  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += parseInt(cuerpo[i], 10) * multiplicador;
    multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
  }

  const resto = 11 - (suma % 11);
  let dvEsperado;
  if (resto === 11) dvEsperado = '0';
  else if (resto === 10) dvEsperado = 'K';
  else dvEsperado = String(resto);

  return dv === dvEsperado;
}

function validarCorreo(correo) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(correo);
}

function validarISO3166(codigo) {
  if (!codigo || typeof codigo !== 'string') return false;
  return ISO_3166_ALPHA2.includes(codigo.toUpperCase());
}

module.exports = { validarRUT, validarCorreo, validarISO3166, ISO_3166_ALPHA2 };
