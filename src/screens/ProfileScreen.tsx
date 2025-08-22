// --- IMPORTAÇÕES --- //
// Importações de bibliotecas e componentes necessários para a tela.
import React from 'react'; // Biblioteca principal do React.
import styled from 'styled-components/native'; // Biblioteca para estilização de componentes.
import { Button } from 'react-native-elements'; // Componente de Botão da biblioteca react-native-elements.
import { useAuth } from '../contexts/AuthContext'; // Hook para acessar o contexto de autenticação (dados do usuário, função signOut).
import { useNavigation } from '@react-navigation/native'; // Hook para acessar o objeto de navegação.
import { NativeStackNavigationProp } from '@react-navigation/native-stack'; // Tipagem para a propriedade de navegação.
import { RootStackParamList } from '../types/navigation'; // Tipagem das rotas de navegação da aplicação.
import theme from '../styles/theme'; // Objeto com as cores e estilos padrão da aplicação.
import Header from '../components/Header'; // Componente de cabeçalho reutilizável.
import { ViewStyle } from 'react-native'; // Tipagem para objetos de estilo.

// --- TIPAGENS --- //

// Define a tipagem para as propriedades de navegação específicas desta tela.
type ProfileScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Profile'>;
};

// --- COMPONENTE PRINCIPAL --- //

const ProfileScreen: React.FC = () => {
  // --- HOOKS E ESTADOS --- //
  const { user, signOut } = useAuth(); // Obtém os dados do usuário logado e a função de logout do contexto.
  const navigation = useNavigation<ProfileScreenProps['navigation']>(); // Obtém o objeto de navegação para poder mudar de tela.

  // --- FUNÇÕES AUXILIARES --- //

  // Função que converte a chave da função do usuário (ex: 'admin') para um texto legível (ex: 'Administrador').
  const getRoleText = (role: string) => {
    switch (role) {
      case 'admin':
        return 'Administrador';
      case 'doctor':
        return 'Médico';
      case 'patient':
        return 'Paciente';
      default:
        return role;
    }
  };

  // --- RENDERIZAÇÃO DO COMPONENTE (JSX) --- //
  return (
    // Container principal que ocupa toda a tela.
    <Container>
      {/* Componente de cabeçalho, exibido no topo da tela. */}
      <Header />
      {/* Container que permite a rolagem do conteúdo. */}
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Título principal da tela: "Meu Perfil". */}
        <Title>Meu Perfil</Title>

        {/* Card que agrupa e exibe as informações do perfil do usuário. */}
        <ProfileCard>
          {/* Exibe a imagem de perfil do usuário. */}
          <Avatar source={{ uri: user?.image || 'https://via.placeholder.com/150' }} />
          {/* Exibe o nome completo do usuário. */}
          <Name>{user?.name}</Name>
          {/* Exibe o email do usuário. */}
          <Email>{user?.email}</Email>
          {/* Badge (etiqueta) colorida que mostra a função do usuário no sistema. */}
          <RoleBadge role={user?.role || ''}>
            <RoleText>{getRoleText(user?.role || '')}</RoleText>
          </RoleBadge>
          
          {/* Renderização condicional: exibe a especialidade apenas se o usuário for um médico. */}
          {user?.role === 'doctor' && (
            <SpecialtyText>Especialidade: {user?.specialty}</SpecialtyText>
          )}
        </ProfileCard>

        {/* Botão para navegar para a tela de edição de perfil. */}
        <Button
          title="Editar Perfil"
          onPress={() => navigation.navigate('EditProfile' as any)} // Ação de clique: navega para a tela 'EditProfile'.
          containerStyle={styles.button as ViewStyle}
          buttonStyle={styles.editButton}
        />

        {/* Botão para retornar à tela anterior. */}
        <Button
          title="Voltar"
          onPress={() => navigation.goBack()} // Ação de clique: volta para a tela anterior na pilha de navegação.
          containerStyle={styles.button as ViewStyle}
          buttonStyle={styles.buttonStyle}
        />

        {/* Botão para fazer logout (sair) da aplicação. */}
        <Button
          title="Sair"
          onPress={signOut} // Ação de clique: chama a função signOut do contexto de autenticação.
          containerStyle={styles.button as ViewStyle}
          buttonStyle={styles.logoutButton}
        />
      </ScrollView>
    </Container>
  );
};

// --- ESTILOS --- //
// Objeto de estilos para componentes que não são styled-components.
const styles = {
  scrollContent: { padding: 20 },
  button: { marginBottom: 20, width: '100%' },
  buttonStyle: { backgroundColor: theme.colors.primary, paddingVertical: 12 },
  editButton: { backgroundColor: theme.colors.success, paddingVertical: 12 },
  logoutButton: { backgroundColor: theme.colors.error, paddingVertical: 12 },
};

// --- COMPONENTES ESTILIZADOS --- //
// Container principal da tela.
const Container = styled.View`
  flex: 1;
  background-color: ${theme.colors.background};
`;

// Componente de ScrollView estilizado.
const ScrollView = styled.ScrollView`
  flex: 1;
`;

// Título principal da tela.
const Title = styled.Text`
  font-size: 24px;
  font-weight: bold;
  color: ${theme.colors.text};
  margin-bottom: 20px;
  text-align: center;
`;

// Card de perfil que agrupa as informações do usuário.
const ProfileCard = styled.View`
  background-color: ${theme.colors.white}; // Cor de fundo branca para destaque.
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
  align-items: center; // Centraliza o conteúdo horizontalmente.
  border-width: 1px;
  border-color: ${theme.colors.border};
`;

// Imagem de perfil do usuário (avatar).
const Avatar = styled.Image`
  width: 120px;
  height: 120px;
  border-radius: 60px; // Metade da largura/altura para criar um círculo.
  margin-bottom: 16px;
`;

// Texto para o nome do usuário.
const Name = styled.Text`
  font-size: 20px;
  font-weight: bold;
  color: ${theme.colors.text};
  margin-bottom: 8px;
`;

// Texto para o email do usuário.
const Email = styled.Text`
  font-size: 16px;
  color: ${theme.colors.text};
  margin-bottom: 8px;
`;

// Badge (etiqueta) para a função do usuário, com cor de fundo dinâmica.
const RoleBadge = styled.View<{ role: string }>`
  background-color: ${(props) => {
    switch (props.role) {
      case 'admin':
        return theme.colors.primary + '20'; // Cor primária com transparência.
      case 'doctor':
        return theme.colors.success + '20'; // Cor de sucesso com transparência.
      default:
        return theme.colors.secondary + '20'; // Cor secundária com transparência.
    }
  }};
  padding: 4px 12px;
  border-radius: 4px;
  margin-bottom: 8px;
`;

// Texto dentro da badge de função.
const RoleText = styled.Text`
  color: ${theme.colors.text};
  font-size: 14px;
  font-weight: 500;
`;

// Texto para a especialidade do médico.
const SpecialtyText = styled.Text`
  font-size: 16px;
  color: ${theme.colors.text};
  margin-top: 8px;
`;

// Exporta o componente para ser usado no sistema de navegação.
export default ProfileScreen;