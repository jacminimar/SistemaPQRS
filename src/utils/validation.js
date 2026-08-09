export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isStrongPassword(password) {
  return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(password);
}

export function isValidPhone(phone) {
  return /^\d{10}$/.test(phone.replace(/\D/g, ''));
}

function isBlank(value) {
  return value === undefined || value === null || String(value).trim() === '';
}

export function validateUsuarioData(form = {}) {
  const errors = {};
  const isAuthRegistration = Boolean(form.usuario || form.password || form.nombre);
  const isPersonaRegistration = Boolean(
    form.tpd
    || form.identificacion
    || form.fechaNacimiento
    || form.sexo
    || form.activo,
  );

  if (isAuthRegistration) {
    if (isBlank(form.usuario)) {
      errors.usuario = 'Campo obligatorio';
    }

    if (isBlank(form.email)) {
      errors.email = 'Campo obligatorio';
    } else if (!isValidEmail(form.email)) {
      errors.email = 'Correo electrónico inválido';
    }

    if (isBlank(form.password)) {
      errors.password = 'Campo obligatorio';
    }

    if (isBlank(form.nombre)) {
      errors.nombre = 'Campo obligatorio';
    }

    return errors;
  }

  if (isPersonaRegistration) {
    const requiredPersonaFields = [
      'tpd',
      'identificacion',
      'primerApellido',
      'primerNombre',
      'fechaNacimiento',
      'sexo',
      'activo',
    ];

    requiredPersonaFields.forEach((field) => {
      if (isBlank(form[field])) {
        errors[field] = 'Campo obligatorio';
      }
    });

    if (form.fechaNacimiento && Number.isNaN(Date.parse(form.fechaNacimiento))) {
      errors.fechaNacimiento = 'Fecha inválida';
    }

    if (form.sexo && !['M', 'F', 'O'].includes(String(form.sexo).toUpperCase())) {
      errors.sexo = 'Valor inválido';
    }

    if (form.activo && !['S', 'N'].includes(String(form.activo).toUpperCase())) {
      errors.activo = 'Valor inválido';
    }

    return errors;
  }

  const requiredFields = [
    'tipoSolicitud',
    'clasificacion',
    'secretaria',
    'prioridad',
    'asunto',
    'descripcion',
    'tipoUsuario',
    'tipoDocumento',
    'numeroDocumento',
    'primerNombre',
    'primerApellido',
    'email',
    'telefono',
    'notificacion',
    'direccion',
  ];

  requiredFields.forEach((field) => {
    const value = form[field];
    if (typeof value === 'string') {
      if (value.trim() === '') {
        errors[field] = 'Campo obligatorio';
      }
    } else if (!value) {
      errors[field] = 'Campo obligatorio';
    }
  });

  if (form.asunto && typeof form.asunto === 'string' && form.asunto.trim() !== '' && form.asunto.trim().length < 3) {
    errors.asunto = 'Mínimo 3 caracteres';
  }

  if (form.descripcion && typeof form.descripcion === 'string' && form.descripcion.length > 1000) {
    errors.descripcion = 'Máximo 1000 caracteres';
  }

  if (form.email && typeof form.email === 'string' && !isValidEmail(form.email)) {
    errors.email = 'Correo electrónico inválido';
  }

  if (form.telefono && typeof form.telefono === 'string' && !isValidPhone(form.telefono)) {
    errors.telefono = 'Teléfono inválido';
  }

  if (form.aceptarDatos === false || form.aceptarDatos === undefined) {
    errors.aceptarDatos = 'Debe aceptar el tratamiento de datos';
  }

  if (form.aceptarTerminos === false || form.aceptarTerminos === undefined) {
    errors.aceptarTerminos = 'Debe aceptar los términos';
  }

  return errors;
}
