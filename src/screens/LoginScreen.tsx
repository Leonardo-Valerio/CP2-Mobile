// --- IMPORTAÇÕES --- //
// Importações de bibliotecas e componentes necessários para a tela.
import React, { useState } from 'react'; // React e o hook useState para gerenciar o estado do formulário.
import styled from 'styled-components/native'; // Biblioteca para estilização de componentes.
import { Input, Button, Text } from 'react-native-elements'; // Componentes de UI (campos de texto, botões) da biblioteca react-native-elements.
import { useAuth } from '../contexts/AuthContext'; // Hook para acessar o contexto de autenticação, especificamente a função signIn.
import theme from '../styles/theme'; // Objeto com as cores e estilos padrão da aplicação.
import { ViewStyle } from 'react-native'; // Tipagem para objetos de estilo.
import { useNavigation } from '@react-navigation/native'; // Hook para acessar o objeto de navegação e mudar de tela.
import { NativeStackNavigationProp } from '@react-navigation/native-stack'; // Tipagem para a propriedade de navegação.
import { RootStackParamList } from '../types/navigation'; // Tipagem de todas as rotas da aplicação.

// --- TIPAGENS --- //

// Define a tipagem para as propriedades de navegação específicas desta tela.
type LoginScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Login'>;
};

// --- COMPONENTE PRINCIPAL --- //

// Declaração do componente funcional LoginScreen.
const LoginScreen: React.FC = () => {
  // --- HOOKS E ESTADOS --- //
  
  // Extrai a função signIn do contexto de autenticação para realizar o login.
  const { signIn } = useAuth();
  // Obtém o objeto de navegação para poder navegar para a tela de registro.
  const navigation = useNavigation<LoginScreenProps['navigation']>();
  
  // Define os estados do componente que irão armazenar os dados do formulário de login.
  const [email, setEmail] = useState(''); // Armazena o email digitado pelo usuário.
  const [password, setPassword] = useState(''); // Armazena a senha digitada pelo usuário.
  const [loading, setLoading] = useState(false); // Controla o estado de carregamento do botão "Entrar".
  const [error, setError] = useState(''); // Armazena mensagens de erro para exibir ao usuário.

  // --- FUNÇÕES DE LÓGICA --- //

  // Função assíncrona chamada quando o usuário clica no botão "Entrar".
  const handleLogin = async () => {
    try {
      setLoading(true); // Ativa o indicador de carregamento.
      setError(''); // Limpa qualquer mensagem de erro anterior.
      
      // Chama a função signIn do contexto de autenticação com as credenciais fornecidas.
      await signIn({ email, password });
      // Se o login for bem-sucedido, o AuthContext irá redirecionar o usuário para a tela apropriada.
    } catch (err) {
      // Se a função signIn lançar um erro (ex: credenciais inválidas), define uma mensagem de erro.
      setError('Email ou senha inválidos');
    } finally {
      // Garante que o indicador de carregamento seja desativado, independentemente do resultado.
      setLoading(false);
    }
  };

  // --- RENDERIZAÇÃO DO COMPONENTE (JSX) --- //
  // O que é retornado aqui é o que aparece na tela do aplicativo.
  return (
    // Componente raiz que centraliza o conteúdo na tela.
    <Container>
      {/* Título principal da tela de login. */}
      <Title>App Marcação de Consultas</Title>
      
      {/* Campo de entrada de texto para o email. */}
      <Input
        placeholder="Email"
        value={email} // O valor do campo é controlado pelo estado 'email'.
        onChangeText={setEmail} // A função 'setEmail' atualiza o estado quando o texto muda.
        autoCapitalize="none" // Impede que o texto seja capitalizado automaticamente.
        keyboardType="email-address" // Otimiza o teclado para digitação de emails.
        containerStyle={styles.input}
      />

      {/* Campo de entrada de texto para a senha. */}
      <Input
        placeholder="Senha"
        value={password} // O valor do campo é controlado pelo estado 'password'.
        onChangeText={setPassword} // A função 'setPassword' atualiza o estado.
        secureTextEntry // Oculta os caracteres digitados (para senhas).
        containerStyle={styles.input}
      />

      {/* Renderização condicional: exibe o texto de erro apenas se a variável 'error' não estiver vazia. */}
      {error ? <ErrorText>{error}</ErrorText> : null}

      {/* Botão principal para submeter o formulário e tentar fazer o login. */}
      <Button
        title="Entrar"
        onPress={handleLogin} // Chama a função de login ao ser clicado.
        loading={loading} // Mostra um indicador de carregamento se 'loading' for true.
        containerStyle={styles.button as ViewStyle}
        buttonStyle={styles.buttonStyle}
      />

      {/* Botão secundário para navegar para a tela de cadastro. */}
      <Button
        title="Cadastrar Novo Paciente"
        onPress={() => navigation.navigate('Register')} // Ação de clique: navega para a tela 'Register'.
        containerStyle={styles.registerButton as ViewStyle}
        buttonStyle={styles.registerButtonStyle}
      />

      {/* Textos de ajuda com credenciais de exemplo para facilitar o teste. */}
      <Text style={styles.hint}>
        Use as credenciais de exemplo:
      </Text>
      <Text style={styles.credentials}>
        Admin: admin@example.com / 123456{'\n'}
        Médicos: joao@example.com, maria@example.com, pedro@example.com / 123456
      </Text>
    </Container>
  );
};

// --- ESTILOS --- //

// Objeto de estilos para componentes que não são styled-components (como os de react-native-elements).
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
  registerButton: {
    marginTop: 10,
    width: '100%',
  },
  registerButtonStyle: {
    backgroundColor: theme.colors.secondary,
    paddingVertical: 12,
  },
  hint: {
    marginTop: 20,
    textAlign: 'center' as const,
    color: theme.colors.text,
  },
  credentials: {
    marginTop: 10,
    textAlign: 'center' as const,
    color: theme.colors.text,
    fontSize: 12,
  },
};

// Componentes estilizados usando a biblioteca styled-components.

// Container principal da tela, que centraliza o formulário verticalmente.
const Container = styled.View`
  flex: 1;
  padding: 20px;
  justify-content: center; // Centraliza o conteúdo na vertical.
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

// Exporta o componente para que ele possa ser usado no sistema de navegação.
export default LoginScreen;