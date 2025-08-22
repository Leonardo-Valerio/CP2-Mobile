// --- IMPORTAÇÕES --- //
// Importações de bibliotecas e componentes necessários para a tela.
import React, { useState } from 'react'; // React e o hook useState para gerenciar o estado do formulário.
import styled from 'styled-components/native'; // Biblioteca para estilização de componentes.
import { Input, Button, Text } from 'react-native-elements'; // Componentes de UI (campos de texto, botões) da biblioteca react-native-elements.
import { useAuth } from '../contexts/AuthContext'; // Hook para acessar o contexto de autenticação, especificamente a função register.
import theme from '../styles/theme'; // Objeto com as cores e estilos padrão da aplicação.
import { ViewStyle } from 'react-native'; // Tipagem para objetos de estilo.
import { useNavigation } from '@react-navigation/native'; // Hook para acessar o objeto de navegação e mudar de tela.
import { NativeStackNavigationProp } from '@react-navigation/native-stack'; // Tipagem para a propriedade de navegação.
import { RootStackParamList } from '../types/navigation'; // Tipagem de todas as rotas da aplicação.

// --- TIPAGENS --- //

// Define a tipagem para as propriedades de navegação específicas desta tela.
type RegisterScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Register'>;
};

// --- COMPONENTE PRINCIPAL --- //

const RegisterScreen: React.FC = () => {
  // --- HOOKS E ESTADOS --- //
  
  // Extrai a função register do contexto de autenticação para criar um novo usuário.
  const { register } = useAuth(); 
  // Obtém o objeto de navegação para poder navegar para a tela de login.
  const navigation = useNavigation<RegisterScreenProps['navigation']>();
  
  // Define os estados do componente que irão armazenar os dados do formulário de cadastro.
  const [name, setName] = useState(''); // Armazena o nome digitado.
  const [email, setEmail] = useState(''); // Armazena o email digitado.
  const [password, setPassword] = useState(''); // Armazena a senha digitada.
  const [loading, setLoading] = useState(false); // Controla o estado de carregamento do botão "Cadastrar".
  const [error, setError] = useState(''); // Armazena mensagens de erro para exibir ao usuário.

  // --- FUNÇÕES DE LÓGICA --- //

  // Função assíncrona chamada quando o usuário clica no botão "Cadastrar".
  const handleRegister = async () => {
    try {
      setLoading(true); // Ativa o indicador de carregamento.
      setError(''); // Limpa qualquer mensagem de erro anterior.

      // Validação simples: verifica se todos os campos foram preenchidos.
      if (!name || !email || !password) {
        setError('Por favor, preencha todos os campos');
        return; // Interrompe a execução se a validação falhar.
      }

      // Chama a função register do contexto de autenticação com os dados fornecidos.
      await register({
        name,
        email,
        password,
      });

      // Após o registro bem-sucedido, navega o usuário para a tela de Login para que ele possa entrar.
      navigation.navigate('Login');
    } catch (err) {
      // Se a função register lançar um erro (ex: email já existe), define uma mensagem de erro.
      setError('Erro ao criar conta. Tente novamente.');
    } finally {
      // Garante que o indicador de carregamento seja desativado, independentemente do resultado.
      setLoading(false);
    }
  };

  // --- RENDERIZAÇÃO DO COMPONENTE (JSX) --- //
  return (
    // Componente raiz que centraliza o conteúdo na tela.
    <Container>
      {/* Título principal da tela de cadastro. */}
      <Title>Cadastro de Paciente</Title>
      
      {/* Campo de entrada de texto para o nome completo. */}
      <Input
        placeholder="Nome completo"
        value={name}
        onChangeText={setName}
        autoCapitalize="words" // Capitaliza a primeira letra de cada palavra.
        containerStyle={styles.input}
      />

      {/* Campo de entrada de texto para o email. */}
      <Input
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none" // Impede a capitalização automática.
        keyboardType="email-address" // Otimiza o teclado para digitação de emails.
        containerStyle={styles.input}
      />

      {/* Campo de entrada de texto para a senha. */}
      <Input
        placeholder="Senha"
        value={password}
        onChangeText={setPassword}
        secureTextEntry // Oculta os caracteres digitados.
        containerStyle={styles.input}
      />

      {/* Renderização condicional: exibe o texto de erro apenas se a variável 'error' não estiver vazia. */}
      {error ? <ErrorText>{error}</ErrorText> : null}

      {/* Botão principal para submeter o formulário e criar a conta. */}
      <Button
        title="Cadastrar"
        onPress={handleRegister} // Chama a função de cadastro ao ser clicado.
        loading={loading} // Mostra um indicador de carregamento se 'loading' for true.
        containerStyle={styles.button as ViewStyle}
        buttonStyle={styles.buttonStyle}
      />

      {/* Botão secundário para voltar à tela de login. */}
      <Button
        title="Voltar para Login"
        onPress={() => navigation.navigate('Login')} // Navega de volta para a tela 'Login'.
        containerStyle={styles.backButton as ViewStyle}
        buttonStyle={styles.backButtonStyle}
      />
    </Container>
  );
};

// --- ESTILOS --- //
// Objeto de estilos para componentes que não são styled-components.
const styles = {
  input: {
    marginBottom: 15,
  },
  button: {
    marginTop: 10,
    width: '100%',
  },
  buttonStyle: {
    backgroundColor: theme.colors.primary,
    paddingVertical: 12,
  },
  backButton: {
    marginTop: 10,
    width: '100%',
  },
  backButtonStyle: {
    backgroundColor: theme.colors.secondary,
    paddingVertical: 12,
  },
};

// --- COMPONENTES ESTILIZADOS --- //
// Container principal da tela, que centraliza o formulário verticalmente.
const Container = styled.View`
  flex: 1;
  padding: 20px;
  justify-content: center;
  background-color: ${theme.colors.background};
`;

// Componente para o título principal da tela.
const Title = styled.Text`
  font-size: 24px;
  font-weight: bold;
  text-align: center;
  margin-bottom: 30px;
  color: ${theme.colors.text};
`;

// Componente para exibir mensagens de erro do formulário.
const ErrorText = styled.Text`
  color: ${theme.colors.error}; // Cor vermelha para indicar erro.
  text-align: center;
  margin-bottom: 10px;
`;

// Exporta o componente para ser usado no sistema de navegação.
export default RegisterScreen;