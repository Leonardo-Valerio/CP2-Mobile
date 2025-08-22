// --- IMPORTAÇÕES --- //
// Importações de bibliotecas e componentes necessários para a tela.
import React, { useState } from 'react'; // React e o hook useState para gerenciar o estado do componente.
import styled from 'styled-components/native'; // Biblioteca para estilização de componentes.
import { ScrollView, ViewStyle, Alert } from 'react-native'; // Componente de rolagem, tipo de estilo e a API de Alerta para pop-ups de confirmação.
import { Button, Input, Avatar, Text } from 'react-native-elements'; // Componentes de UI: Botão, Campo de texto, Avatar e Texto.
import { useAuth } from '../contexts/AuthContext'; // Hook para acessar o contexto de autenticação (dados do usuário, funções de atualização e exclusão).
import { useNavigation, useFocusEffect } from '@react-navigation/native'; // Hooks para navegação e para executar efeitos quando a tela está em foco.
import { NativeStackNavigationProp } from '@react-navigation/native-stack'; // Tipagem para a propriedade de navegação.
import { RootStackParamList } from '../types/navigation'; // Tipagem das rotas de navegação da aplicação.
import theme from '../styles/theme'; // Objeto com as cores e estilos padrão da aplicação.
import Header from '../components/Header'; // Componente de cabeçalho reutilizável.

// --- TIPAGENS --- //

// Define a tipagem para as propriedades de navegação específicas desta tela.
type ProfileScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Profile'>;
};

// --- COMPONENTE PRINCIPAL --- //

const ProfileScreen: React.FC = () => {
  // --- HOOKS E ESTADOS --- //
  const { user, updateUser, deleteAccount } = useAuth(); // Obtém o usuário logado e as funções para atualizar perfil e deletar conta.
  const navigation = useNavigation<ProfileScreenProps['navigation']>(); // Obtém o objeto de navegação.

  // Estados para gerenciar os dados do formulário e o modo de edição.
  const [name, setName] = useState(user?.name || ''); // Armazena o nome do usuário.
  const [email, setEmail] = useState(user?.email || ''); // Armazena o email do usuário.
  const [isEditing, setIsEditing] = useState(false); // Controla se o formulário está em modo de edição (true) ou visualização (false).
  const [loading, setLoading] = useState(false); // Controla o indicador de carregamento do botão "Salvar".

  // --- FUNÇÕES DE LÓGICA --- //

  // Hook que executa uma função toda vez que a tela entra em foco.
  // Usado aqui para garantir que os dados do perfil estejam sempre atualizados.
  useFocusEffect(
    React.useCallback(() => {
      if (user) {
        setName(user.name);
        setEmail(user.email);
        setIsEditing(false); // Reseta para o modo de visualização ao focar na tela.
      }
    }, [user])
  );

  // Função para salvar as alterações do perfil.
  const handleUpdateProfile = async () => {
    if (!user) return; // Retorna se não houver usuário.

    setLoading(true); // Ativa o indicador de carregamento.
    try {
      await updateUser(user.id, { name, email }); // Chama a função de atualização do contexto.
      Alert.alert('Sucesso', 'Perfil atualizado com sucesso!'); // Exibe um alerta de sucesso.
      setIsEditing(false); // Sai do modo de edição.
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível atualizar o perfil.');
      console.error(error);
    } finally {
      setLoading(false); // Desativa o indicador de carregamento.
    }
  };

  // Função para excluir a conta do usuário, com dupla confirmação.
  const handleDeleteAccount = () => {
    Alert.alert(
      'Excluir Conta',
      'Esta ação é irreversível. Você tem certeza que deseja excluir sua conta?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => {
            // Segunda confirmação para evitar exclusão acidental.
            Alert.alert(
              'Confirmação Final',
              'Todos os seus dados serão permanentemente apagados. Confirma a exclusão?',
              [
                { text: 'Não', style: 'cancel' },
                {
                  text: 'Sim, Excluir',
                  style: 'destructive',
                  onPress: async () => {
                    await deleteAccount(); // Chama a função de exclusão do contexto.
                  },
                },
              ]
            );
          },
        },
      ]
    );
  };

  // --- RENDERIZAÇÃO DO COMPONENTE (JSX) --- //
  return (
    // Container principal que ocupa toda a tela.
    <Container>
      {/* Componente de cabeçalho, exibido no topo da tela. */}
      <Header />
      {/* Container que permite a rolagem do conteúdo. */}
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Title>Meu Perfil</Title>

        {/* Componente Avatar que exibe a inicial do nome do usuário. */}
        <Avatar
          rounded
          size="large"
          title={user?.name.charAt(0).toUpperCase()} // Pega a primeira letra do nome e a torna maiúscula.
          containerStyle={styles.avatar}
          overlayContainerStyle={{ backgroundColor: theme.colors.primary }}
        />
        
        {/* Campo de texto para o nome do usuário. */}
        <Input
          label="Nome"
          value={name}
          onChangeText={setName}
          disabled={!isEditing} // O campo fica desabilitado (não editável) se não estiver em modo de edição.
        />

        {/* Campo de texto para o email do usuário. */}
        <Input
          label="Email"
          value={email}
          onChangeText={setEmail}
          disabled={!isEditing} // O campo fica desabilitado se não estiver em modo de edição.
          autoCapitalize="none"
          keyboardType="email-address"
        />

        {/* Renderização condicional dos botões de ação. */}
        {isEditing ? (
          // Se estiver em modo de edição, mostra os botões "Salvar" e "Cancelar".
          <>
            <Button
              title="Salvar Alterações"
              onPress={handleUpdateProfile}
              loading={loading}
              containerStyle={styles.button as ViewStyle}
              buttonStyle={styles.saveButton}
            />
            <Button
              title="Cancelar Edição"
              onPress={() => setIsEditing(false)} // Volta para o modo de visualização.
              type="outline"
              containerStyle={styles.button as ViewStyle}
            />
          </>
        ) : (
          // Se estiver em modo de visualização, mostra o botão "Editar Perfil".
          <Button
            title="Editar Perfil"
            onPress={() => setIsEditing(true)} // Entra no modo de edição.
            containerStyle={styles.button as ViewStyle}
            buttonStyle={styles.buttonStyle}
          />
        )}
        
        {/* Botão para navegar para a tela de alteração de senha. */}
        <Button
          title="Alterar Senha"
          onPress={() => navigation.navigate('ChangePassword')}
          containerStyle={styles.button as ViewStyle}
          buttonStyle={styles.secondaryButton}
        />
        
        {/* Botão para iniciar o processo de exclusão da conta. */}
        <Button
          title="Excluir Conta"
          onPress={handleDeleteAccount}
          containerStyle={styles.button as ViewStyle}
          buttonStyle={styles.deleteButton}
        />
      </ScrollView>
    </Container>
  );
};

// --- ESTILOS --- //
// Objeto de estilos para componentes que não são styled-components.
const styles = {
  scrollContent: { padding: 20 },
  avatar: { alignSelf: 'center', marginBottom: 20 },
  button: { marginVertical: 10, width: '100%' },
  buttonStyle: { backgroundColor: theme.colors.primary, paddingVertical: 12 },
  saveButton: { backgroundColor: theme.colors.success, paddingVertical: 12 },
  secondaryButton: { backgroundColor: theme.colors.secondary, paddingVertical: 12 },
  deleteButton: { backgroundColor: theme.colors.error, paddingVertical: 12 },
};

// --- COMPONENTES ESTILIZADOS --- //
// Container principal da tela.
const Container = styled.View`
  flex: 1;
  background-color: ${theme.colors.background};
`;

// Título principal da tela.
const Title = styled.Text`
  font-size: 24px;
  font-weight: bold;
  color: ${theme.colors.text};
  margin-bottom: 20px;
  text-align: center;
`;

// Exporta o componente para ser usado no sistema de navegação.
export default ProfileScreen;