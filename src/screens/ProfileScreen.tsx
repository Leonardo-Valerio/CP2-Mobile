// --- IMPORTAÇÕES --- //
import React from 'react';
import styled from 'styled-components/native';
import { Button, ButtonProps } from 'react-native-elements';
import { useAuth } from '../contexts/AuthContext';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import theme from '../styles/theme';
import Header from '../components/Header';

// --- TIPAGENS E CONFIGURAÇÕES --- //

type ProfileScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Profile'>;

// Objeto de configuração para as funções (roles).
// Centraliza a lógica de texto e cores, facilitando a manutenção e a adição de novas roles.
const roleConfig = {
  admin: {
    label: 'Administrador',
    badgeColor: `${theme.colors.primary}30`, // Cor com transparência
  },
  doctor: {
    label: 'Médico',
    badgeColor: `${theme.colors.success}30`,
  },
  patient: {
    label: 'Paciente',
    badgeColor: `${theme.colors.secondary}30`,
  },
};

// --- COMPONENTE PRINCIPAL --- //

const ProfileScreen: React.FC = () => {
  // --- HOOKS --- //
  const { user, signOut } = useAuth();
  const navigation = useNavigation<ProfileScreenNavigationProp>();

  // --- DADOS DERIVADOS --- //
  // Obtém as configurações da role atual do usuário, com um fallback seguro.
  const userRole = user?.role || 'patient';
  const { label: roleLabel, badgeColor } = roleConfig[userRole as keyof typeof roleConfig] || roleConfig.patient;

  // --- RENDERIZAÇÃO --- //
  return (
    <Container>
      <Header />
      <StyledScrollView contentContainerStyle={{ padding: 20, flexGrow: 1 }}>
        <Title>Meu Perfil</Title>

        <ProfileCard>
          <Avatar source={{ uri: user?.image || 'https://via.placeholder.com/150' }} />
          <Name>{user?.name}</Name>
          <Email>{user?.email}</Email>
          
          {/* O RoleBadge agora recebe a cor diretamente via props, tornando-o mais reutilizável */}
          <RoleBadge backgroundColor={badgeColor}>
            <RoleText>{roleLabel}</RoleText>
          </RoleBadge>
          
          {userRole === 'doctor' && (
            <SpecialtyText>Especialidade: {user?.specialty}</SpecialtyText>
          )}
        </ProfileCard>

        <ActionsContainer>
          <EditButton
            title="Editar Perfil"
            onPress={() => navigation.navigate('EditProfile')} // 'as any' removido para maior segurança de tipo
          />
          <BackButton
            title="Voltar"
            onPress={() => navigation.goBack()}
          />
          <LogoutButton
            title="Sair"
            onPress={signOut}
          />
        </ActionsContainer>
      </StyledScrollView>
    </Container>
  );
};

// --- COMPONENTES ESTILIZADOS --- //

const Container = styled.View`
  flex: 1;
  background-color: ${theme.colors.background};
`;

const StyledScrollView = styled.ScrollView`
  flex: 1;
`;

const Title = styled.Text`
  font-size: 24px;
  font-weight: bold;
  color: ${theme.colors.text};
  margin-bottom: 20px;
  text-align: center;
`;

const ProfileCard = styled.View`
  background-color: ${theme.colors.white};
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 30px;
  align-items: center;
  border-width: 1px;
  border-color: ${theme.colors.border};
  /* Adicionando uma sombra sutil para elevação (opcional) */
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  elevation: 3;
`;

const Avatar = styled.Image`
  width: 120px;
  height: 120px;
  border-radius: 60px;
  margin-bottom: 16px;
  border-width: 3px;
  border-color: ${theme.colors.primary};
`;

const Name = styled.Text`
  font-size: 22px;
  font-weight: bold;
  color: ${theme.colors.text};
  margin-bottom: 8px;
`;

const Email = styled.Text`
  font-size: 16px;
  color: ${theme.colors.textSecondary};
  margin-bottom: 16px;
`;

// Componente Badge agora é mais simples: apenas um container com cor de fundo customizável.
const RoleBadge = styled.View<{ backgroundColor: string }>`
  background-color: ${(props) => props.backgroundColor};
  padding: 5px 15px;
  border-radius: 15px;
  margin-bottom: 8px;
`;

const RoleText = styled.Text`
  color: ${theme.colors.text};
  font-size: 14px;
  font-weight: 600;
`;

const SpecialtyText = styled.Text`
  font-size: 16px;
  color: ${theme.colors.textSecondary};
  margin-top: 8px;
`;

const ActionsContainer = styled.View`
  width: 100%;
  margin-top: auto; /* Empurra os botões para o final se houver espaço */
`;

// --- BOTÕES ESTILIZADOS --- //
// Base para todos os botões, unificando estilos comuns.
const BaseButton = styled(Button).attrs<ButtonProps>({
  containerStyle: {
    marginBottom: 15,
    width: '100%',
  },
  buttonStyle: {
    paddingVertical: 14,
    borderRadius: 8,
  },
  titleStyle: {
    fontWeight: 'bold',
  },
})``;

// Variações de botões que herdam o estilo base e apenas mudam a cor.
const EditButton = styled(BaseButton).attrs({
  buttonStyle: {
    backgroundColor: theme.colors.success,
  },
})``;

const BackButton = styled(BaseButton).attrs({
  buttonStyle: {
    backgroundColor: theme.colors.primary,
  },
})``;

const LogoutButton = styled(BaseButton).attrs({
  buttonStyle: {
    backgroundColor: theme.colors.error,
  },
})``;

export default ProfileScreen;