class validForm {
    constructor() {
        this.form = document.querySelector('.contact-form');

        // coloca-se o método no construtor para carregar assim que chamar a classe
        this.event();
    }
    
    event() {
        this.form.addEventListener('submit', e => {
            this.handleSubmit(e);
        });
    }

    handleSubmit(e) {
        e.preventDefault();
        const fieldValid = this.fieldValid();
        const passwordValid = this.passwordValid();

        // Se ambas as válidações foram true o formulário será enviado
        if(fieldValid && passwordValid) {
            alert("Formulário de cadastro enviado!");

            // Execução do submit do formulario
            this.form.submit();
        }
    }

    passwordValid() {
        let flag = true;
        
        const fieldPassword = this.form.querySelector('.senha');
        const fieldRepeatPassword = this.form.querySelector('.repetir-senha');

        if (!fieldPassword || !fieldRepeatPassword) return false;
        if (!fieldPassword.value && !fieldRepeatPassword.value) return true;

        if(fieldPassword.value !== fieldRepeatPassword.value ) {
            this.createError(fieldPassword,`Campos "Senha" e "Confirme sua senha" precisam ser iguais.`);
            this.createError(fieldRepeatPassword,`Campos "Senha" e "Confirme sua senha" precisam ser iguais.`);
            flag = false;
        }

        if(fieldPassword.value.length < 6 || fieldPassword.value.length > 12) {
            flag = false;
            this.createError(fieldPassword,`Senha precisa ter entre 6 e 12 caracteres`);
        }

        return flag;
    }

    fieldValid() {
        // flag que vai determinar se o formulario pod eou não ser enviado, após todos os procedimentos de checagem de error
        let flag = true;

        for(let errorText of this.form.querySelectorAll('.error-text')) {
            // Removerá o elemento da class para evitar mensagens repetidas no input
            errorText.remove();
        }

        for (let field of this.form.querySelectorAll('.validar')) {

            // Pega o valor do label anterior ao input
            const label = field.previousElementSibling.innerText;

            // Mensagem de campos não preenchidos
            if(!field.value) {
                this.createError(field,`Campo "${label}" não pode estar em branco.`)

                // Identificando o error a flag será false, impossibilitando que o formulario seja enviado com error
                flag = false;
                continue;
            }

            // Verificando o campo CPF
            if(field.classList.contains('cpf')) {
                if(!this.validationCPF(field)) flag = false;
            };

            // Verificando o campo usuário
            if(field.classList.contains('usuario')) {
                if(!this.validationUser(field)) flag = false;
            };
        }

        return flag;
    }

    validationUser(field) {
        const user = field.value;
        let flag = true;

        if(user.length < 3 || user.length > 12 ) {
            this.createError(field,'Usuário deverá ter entre 3 e 12 caracteres.');
            flag = false;
        }

        if(!user.match(/^[a-zA-Z0-9]+$/g)) {
            this.createError(field,'Usuário só poderá conter letras e/ou números.');
            flag = false;
        }
        
        return flag;
    }
    
    // Está função utiliza a class de validação de CPF que está em outro script
    validationCPF(field) {
        // Chamando a classe
        const cpf = new ValidaCPF(field.value);

        // Chama o método de validação da classe, para verificar se o CPF é true ou false
        if(!cpf.valida()) {
            this.createError(field,'CPF inválido.');
            return false;
        };

        return true;
    }

    createError(field,msg) {
        const div = document.createElement('div');
        div.innerHTML = msg;
        div.classList.add('error-text');

        // Inserção da div after end (depois/final do input)
        field.insertAdjacentElement('afterend',div);
    }

}

// Instância
const valid = new validForm();
