const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function buildField({ value, label, classes }) {
  const errors = [];
  const field = {
    value,
    classList: {
      contains: (name) => classes.includes(name),
    },
    previousElementSibling: { innerText: label },
    insertAdjacentElement: (position, element) => {
      errors.push(element);
    },
  };
  field.errors = errors;
  return field;
}

function createForm({ fields, password, repeatPassword }) {
  const form = {
    addEventListener() {},
    querySelector(selector) {
      if (selector === '.senha') return password;
      if (selector === '.repetir-senha') return repeatPassword;
      return null;
    },
    querySelectorAll(selector) {
      if (selector === '.validar') return fields;
      if (selector === '.error-text') return [];
      return [];
    },
  };
  return form;
}

test('blank fields should not trigger additional validation errors', () => {
  const nome = buildField({ value: '', label: 'Nome', classes: ['nome', 'validar'] });
  const sobrenome = buildField({ value: 'Silva', label: 'Sobrenome', classes: ['sobrenome', 'validar'] });
  const cpf = buildField({ value: '', label: 'CPF', classes: ['cpf', 'validar'] });
  const usuario = buildField({ value: '', label: 'Usuário', classes: ['usuario', 'validar'] });
  const senha = buildField({ value: '', label: 'Senha', classes: ['senha', 'validar'] });
  const repetirSenha = buildField({ value: '', label: 'Confirme sua Senha', classes: ['repetir-senha', 'validar'] });

  const form = createForm({
    fields: [nome, sobrenome, cpf, usuario, senha, repetirSenha],
    password: senha,
    repeatPassword: repetirSenha,
  });

  const context = {
    document: {
      querySelector(selector) {
        if (selector === '.contact-form') return form;
        return null;
      },
      createElement(tag) {
        return {
          tagName: tag,
          classList: { add() {} },
          innerHTML: '',
        };
      },
    },
    alert() {},
  };

  const source = fs.readFileSync('./assets/js/formulario.js', 'utf8');
  vm.runInNewContext(source, context);

  const instance = vm.runInContext('new validForm()', context);
  const valid = instance.fieldValid();

  assert.equal(valid, false);
  assert.equal(nome.errors.length, 1);
  assert.equal(usuario.errors.length, 1);
  assert.equal(senha.errors.length, 1);
  assert.equal(repetirSenha.errors.length, 1);
});

test('password validation should ignore empty passwords', () => {
  const senha = buildField({ value: '', label: 'Senha', classes: ['senha', 'validar'] });
  const repetirSenha = buildField({ value: '', label: 'Confirme sua Senha', classes: ['repetir-senha', 'validar'] });

  const form = createForm({
    fields: [senha, repetirSenha],
    password: senha,
    repeatPassword: repetirSenha,
  });

  const context = {
    document: {
      querySelector(selector) {
        if (selector === '.contact-form') return form;
        return null;
      },
      createElement(tag) {
        return {
          tagName: tag,
          classList: { add() {} },
          innerHTML: '',
        };
      },
    },
    alert() {},
  };

  const source = fs.readFileSync('./assets/js/formulario.js', 'utf8');
  vm.runInNewContext(source, context);

  const instance = vm.runInContext('new validForm()', context);
  const valid = instance.passwordValid();

  assert.equal(valid, true);
  assert.equal(senha.errors.length, 0);
  assert.equal(repetirSenha.errors.length, 0);
});
