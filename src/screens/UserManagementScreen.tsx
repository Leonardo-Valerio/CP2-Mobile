// --- IMPORTAÇÕES --- //
// Importações de bibliotecas e componentes necessários para a tela.
import React, { useState } from 'react'; // React e o hook useState para gerenciar o estado do componente.
import styled from 'styled-components/native'; // Biblioteca para estilização de componentes.
import { ScrollView, ViewStyle, TextStyle } from 'react-native'; // Componente de rolagem e tipos de estilo.
import { Button, ListItem, Text } from 'react-native-elements'; // Componentes de UI da biblioteca react-native-elements.
import { useAuth } from '../contexts/AuthContext'; // Hook para acessar o contexto de autenticação (obter o usuário logado).
import { useNavigation, useFocusEffect } from '@react-navigation/native'; // Hooks para navegação e para executar efeitos quando a tela está em foco.
import { NativeStackNavigationProp } from '@react-navigation/native-stack'; // Tipagem para a propriedade de navegação.
import { RootStackParamList } from '../types/navigation'; // Tipagem das rotas de navegação da aplicação.
import theme from '../styles/theme'; // Objeto com as cores e estilos padrão da aplicação.
import Header from '../components/Header'; // Componente de cabeçalho reutilizável.
import AsyncStorage from '@react-native-async-storage/async-storage'; // Biblioteca para armazenamento local de dados no dispositivo.

// --- TIPAGENS --- //

// Define a tipagem para as propriedades de navegação específicas desta tela.
type UserManagementScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'UserManagement'>;
};

// Interface que define a estrutura de um objeto de usuário.
interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'doctor' | 'patient';
}

// Interface para as propriedades de estilo que dependem da função (role) do usuário.
interface StyledProps {
  role: string;
}

// --- COMPONENTE PRINCIPAL --- //

const UserManagementScreen: React.FC = () => {
  // --- HOOKS E ESTADOS --- //
  const { user } = useAuth(); // Obtém os dados do administrador logado.
  const navigation = useNavigation<UserManagementScreenProps['navigation']>(); // Obtém o objeto de navegação.

  // Estados para gerenciar a lista de usuários e o indicador de carregamento.
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // --- FUNÇÕES DE LÓGICA --- //

  // Função para carregar todos os usuários do armazenamento local.
  const loadUsers = async () => {
    try {
      const storedUsers = await AsyncStorage.getItem('@MedicalApp:users');
      if (storedUsers) {
        const allUsers: User[] = JSON.parse(storedUsers);
        // Filtra o próprio administrador da lista para que ele não possa se auto-gerenciar nesta tela.
        const filteredUsers = allUsers.filter(u => u.id !== user?.id);
        setUsers(filteredUsers); // Atualiza o estado com a lista de usuários filtrada.
      }
    } catch (error) {
      console.error('Erro ao carregar usuários:', error);
    } finally {
      setLoading(false); // Desativa o indicador de carregamento.
    }
  };

  // Função para deletar um usuário específico.
  const handleDeleteUser = async (userId: string) => {
    try {
      const storedUsers = await AsyncStorage.getItem('@MedicalApp:users');
      if (storedUsers) {
        const allUsers: User[] = JSON.parse(storedUsers);
        // Cria uma nova lista contendo todos os usuários, exceto aquele com o ID a ser deletado.
        const updatedUsers = allUsers.filter(u => u.id !== userId);
        // Salva a nova lista de volta no armazenamento.
        await AsyncStorage.setItem('@MedicalApp:users', JSON.stringify(updatedUsers));
        loadUsers(); // Recarrega a lista na tela para refletir a exclusão.
      }
    } catch (error) {
      console.error('Erro ao deletar usuário:', error);
    }
  };

  // Hook que executa a função loadUsers toda vez que a tela entra em foco.
  useFocusEffect(
    React.useCallback(() => {
      loadUsers();
    }, [])
  );

  // Função auxiliar para converter a chave de função (role) em texto legível.
  const getRoleText = (role: string) => {
    switch (role) {
      case 'admin': return 'Administrador';
      case 'doctor': return 'Médico';
      case 'patient': return 'Paciente';
      default: return role;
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
        {/* Título principal da tela: "Gerenciar Usuários". */}
        <Title>Gerenciar Usuários</Title>

        {/* Botão para adicionar um novo usuário (funcionalidade a ser implementada). */}
        <Button
          title="Adicionar Novo Usuário"
          onPress={() => {}} // Ação de clique vazia por enquanto.
          containerStyle={styles.button as ViewStyle}
          buttonStyle={styles.buttonStyle}
        />

        {/* Renderização condicional baseada no estado de carregamento e na existência de usuários. */}
        {loading ? (
          <LoadingText>Carregando usuários...</LoadingText>
        ) : users.length === 0 ? (
          <EmptyText>Nenhum usuário cadastrado</EmptyText>
        ) : (
          // Mapeia a lista de usuários para renderizar um card para cada um.
          users.map((user) => (
            // Card individual para cada usuário.
            <UserCard key={user.id}>
              <ListItem.Content>
                {/* Nome do usuário. */}
                <ListItem.Title style={styles.userName as TextStyle}>
                  {user.name}
                </ListItem.Title>
                {/* Email do usuário. */}
                <ListItem.Subtitle style={styles.userEmail as TextStyle}>
                  {user.email}
                </ListItem.Subtitle>
                {/* Badge (etiqueta) colorida com a função do usuário. */}
                <RoleBadge role={user.role}>
                  <RoleText role={user.role}>
                    {getRoleText(user.role)}
                  </RoleText>
                </RoleBadge>
                {/* Container para os botões de ação (Editar/Excluir). */}
                <ButtonContainer>
                  {/* Botão para editar o usuário (funcionalidade a ser implementada). */}
                  <Button
                    title="Editar"
                    onPress={() => {}}
                    containerStyle={styles.actionButton as ViewStyle}
                    buttonStyle={styles.editButton}
                  />
                  {/* Botão para excluir o usuário. */}
                  <Button
                    title="Excluir"
                    onPress={() => handleDeleteUser(user.id)}
                    containerStyle={styles.actionButton as ViewStyle}
                    buttonStyle={styles.deleteButton}
                  />
                </ButtonContainer>
              </ListItem.Content>
            </UserCard>
          ))
        )}

        {/* Botão para voltar à tela anterior (Dashboard do Admin). */}
        <Button
          title="Voltar"
          onPress={() => navigation.goBack()}
          containerStyle={styles.button as ViewStyle}
          buttonStyle={styles.backButton}
        />
      </ScrollView>
    </Container>
  );
};

// --- ESTILOS --- //
const styles = {
  scrollContent: { padding: 20 },
  button: { marginBottom: 20, width: '100%' },
  buttonStyle: { backgroundColor: theme.colors.primary, paddingVertical: 12 },
  backButton: { backgroundColor: theme.colors.secondary, paddingVertical: 12 },
  actionButton: { marginTop: 8, width: '48%' },
  editButton: { backgroundColor: theme.colors.primary, paddingVertical: 8 },
  deleteButton: { backgroundColor: theme.colors.error, paddingVertical: 8 },
  userName: { fontSize: 18, fontWeight: '700', color: theme.colors.text },
  userEmail: { fontSize: 14, color: theme.colors.text, marginTop: 4 },
};

// --- COMPONENTES ESTILIZADOS --- //
const Container = styled.View`
  flex: 1;
  background-color: ${theme.colors.background};
`;
const Title = styled.Text`
  font-size: 24px;
  font-weight: bold;
  color: ${theme.colors.text};
  margin-bottom: 20px;
  text-align: center;
`;
const UserCard = styled(ListItem)`
  background-color: ${theme.colors.white};
  border-radius: 8px;
  margin-bottom: 10px;
  padding: 15px;
  border-width: 1px;
  border-color: ${theme.colors.border};
`;
const LoadingText = styled.Text`
  text-align: center;
  color: ${theme.colors.text};
  font-size: 16px;
  margin-top: 20px;
`;
const EmptyText = styled.Text`
  text-align: center;
  color: ${theme.colors.text};
  font-size: 16px;
  margin-top: 20px;
`;
// Badge (etiqueta) para a função do usuário, com cor de fundo dinâmica.
const RoleBadge = styled.View<StyledProps>`
  background-color: ${(props) => {
    switch (props.role) {
      case 'admin': return theme.colors.primary + '20';
      case 'doctor': return theme.colors.success + '20';
      default: return theme.colors.secondary + '20';
    }
  }};
  padding: 4px 8px;
  border-radius: 4px;
  align-self: flex-start;
  margin-top: 8px;
`;
// Texto dentro da badge, com cor dinâmica.
const RoleText = styled.Text<StyledProps>`
  color: ${(props) => {
    switch (props.role) {
      case 'admin': return theme.colors.primary;
      case 'doctor': return theme.colors.success;
      default: return theme.colors.secondary;
    }
  }};
  font-size: 12px;
  font-weight: 500;
`;
// Container que alinha os botões de ação horizontalmente.
const ButtonContainer = styled.View`
  flex-direction: row;
  justify-content: space-between;
  margin-top: 8px;
`;

// Exporta o componente para ser usado no sistema de navegação.
export default UserManagementScreen;