// Importações de bibliotecas e componentes necessários.
import React, { useState } from 'react'; // React e o hook useState para gerenciar o estado do componente.
import styled from 'styled-components/native'; // Biblioteca para estilização de componentes.
import { ScrollView, ViewStyle, TextStyle } from 'react-native'; // Componente para permitir rolagem e tipos para estilos.
import { Button, ListItem, Text } from 'react-native-elements'; // Componentes de UI da biblioteca react-native-elements.
import { useAuth } from '../contexts/AuthContext'; // Hook para acessar o contexto de autenticação (dados do usuário, função signOut).
import { useNavigation, useFocusEffect } from '@react-navigation/native'; // Hooks para navegação e para executar efeitos quando a tela está em foco.
import { NativeStackNavigationProp } from '@react-navigation/native-stack'; // Tipagem para a propriedade de navegação.
import { RootStackParamList } from '../types/navigation'; // Tipagem das rotas de navegação da aplicação.
import theme from '../styles/theme'; // Objeto com as cores e estilos padrão da aplicação.
import Header from '../components/Header'; // Componente de cabeçalho reutilizável.
import StatisticsCard from '../components/StatisticsCard'; // Componente para exibir cartões de estatísticas.
import { statisticsService, Statistics } from '../services/statistics'; // Serviço e tipo para buscar dados de estatísticas.
import AsyncStorage from '@react-native-async-storage/async-storage'; // Biblioteca para armazenamento local de dados no dispositivo.

// --- TIPAGENS --- //

// Define a tipagem para as propriedades de navegação específicas desta tela.
type AdminDashboardScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'AdminDashboard'>;
};

// Interface que define a estrutura de um objeto de agendamento (consulta).
interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  doctorName: string;
  date: string;
  time: string;
  specialty: string;
  status: 'pending' | 'confirmed' | 'cancelled';
}

// Interface que define a estrutura de um objeto de usuário.
interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'doctor' | 'patient';
}

// Interface para as propriedades de estilo que dependem do status da consulta.
interface StyledProps {
  status: string;
}

// --- FUNÇÕES AUXILIARES DE ESTILO --- //

// Função que retorna uma cor específica com base no status da consulta.
// Usado para colorir o texto e o fundo do status (Pendente, Confirmada, Cancelada).
const getStatusColor = (status: string) => {
  switch (status) {
    case 'confirmed':
      return theme.colors.success; // Verde para 'confirmado'.
    case 'cancelled':
      return theme.colors.error; // Vermelho para 'cancelado'.
    default:
      return theme.colors.warning; // Laranja para 'pendente'.
  }
};

// Função que retorna o texto traduzido para o status da consulta.
const getStatusText = (status: string) => {
  switch (status) {
    case 'confirmed':
      return 'Confirmada';
    case 'cancelled':
      return 'Cancelada';
    default:
      return 'Pendente';
  }
};


// --- COMPONENTE PRINCIPAL --- //

// Declaração do componente funcional AdminDashboardScreen.
const AdminDashboardScreen: React.FC = () => {
  // --- HOOKS E ESTADOS --- //
  
  // Extrai o usuário logado e a função de logout do contexto de autenticação.
  const { user, signOut } = useAuth();
  // Obtém o objeto de navegação para poder navegar entre telas.
  const navigation = useNavigation<AdminDashboardScreenProps['navigation']>();
  
  // Define os estados do componente usando o hook useState.
  const [appointments, setAppointments] = useState<Appointment[]>([]); // Armazena a lista de consultas.
  const [users, setUsers] = useState<User[]>([]); // Armazena a lista de usuários.
  const [statistics, setStatistics] = useState<Statistics | null>(null); // Armazena os dados de estatísticas.
  const [loading, setLoading] = useState(true); // Controla a exibição do indicador de carregamento.

  // --- FUNÇÕES DE LÓGICA --- //

  // Função assíncrona para carregar todos os dados necessários da tela (consultas, usuários, estatísticas) do AsyncStorage.
  const loadData = async () => {
    try {
      // Carrega as consultas armazenadas localmente.
      const storedAppointments = await AsyncStorage.getItem('@MedicalApp:appointments');
      if (storedAppointments) {
        const allAppointments: Appointment[] = JSON.parse(storedAppointments);
        setAppointments(allAppointments); // Atualiza o estado com as consultas encontradas.
      }

      // Carrega os usuários armazenados localmente.
      const storedUsers = await AsyncStorage.getItem('@MedicalApp:users');
      if (storedUsers) {
        const allUsers: User[] = JSON.parse(storedUsers);
        setUsers(allUsers); // Atualiza o estado com os usuários encontrados.
      }

      // Carrega as estatísticas gerais usando o serviço de estatísticas.
      const stats = await statisticsService.getGeneralStatistics();
      setStatistics(stats); // Atualiza o estado com as estatísticas.
    } catch (error) {
      console.error('Erro ao carregar dados:', error); // Exibe um erro no console caso algo falhe.
    } finally {
      setLoading(false); // Garante que o estado de 'loading' seja desativado ao final, com ou sem erro.
    }
  };

  // Hook que executa a função loadData toda vez que a tela entra em foco.
  // Isso garante que os dados estejam sempre atualizados ao navegar para esta tela.
  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [])
  );

  // Função para atualizar o status de uma consulta (confirmar ou cancelar).
  const handleUpdateStatus = async (appointmentId: string, newStatus: 'confirmed' | 'cancelled') => {
    try {
      // Busca a lista atual de consultas no AsyncStorage.
      const storedAppointments = await AsyncStorage.getItem('@MedicalApp:appointments');
      if (storedAppointments) {
        let allAppointments: Appointment[] = JSON.parse(storedAppointments);
        // Mapeia a lista de consultas e atualiza o status da consulta com o ID correspondente.
        const updatedAppointments = allAppointments.map(appointment => {
          if (appointment.id === appointmentId) {
            return { ...appointment, status: newStatus };
          }
          return appointment;
        });
        // Salva a lista atualizada de volta no AsyncStorage.
        await AsyncStorage.setItem('@MedicalApp:appointments', JSON.stringify(updatedAppointments));
        loadData(); // Recarrega os dados da tela para refletir a mudança.
      }
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
    }
  };

  // --- RENDERIZAÇÃO DO COMPONENTE (JSX) --- //
  // O que é retornado aqui é o que aparece na tela do aplicativo.
  return (
    // Componente raiz que ocupa toda a tela.
    <Container>
      {/* Componente de cabeçalho, exibido no topo da tela. */}
      <Header />
      {/* Container que permite a rolagem do conteúdo. */}
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Título principal da tela: "Painel Administrativo" */}
        <Title>Painel Administrativo</Title>

        {/* Botão que leva para a tela de gerenciamento de usuários. */}
        <Button
          title="Gerenciar Usuários"
          onPress={() => navigation.navigate('UserManagement')} // Ação de clique: navega para 'UserManagement'.
          containerStyle={styles.button as ViewStyle}
          buttonStyle={styles.buttonStyle}
        />

        {/* Botão que leva para a tela de perfil do usuário. */}
        <Button
          title="Meu Perfil"
          onPress={() => navigation.navigate('Profile')} // Ação de clique: navega para 'Profile'.
          containerStyle={styles.button as ViewStyle}
          buttonStyle={styles.buttonStyle}
        />

        {/* Título da seção de estatísticas: "Estatísticas Gerais" */}
        <SectionTitle>Estatísticas Gerais</SectionTitle>
        {/* Renderização condicional: exibe o grid de estatísticas apenas se os dados já foram carregados. */}
        {statistics && (
          // Grid que organiza os cartões de estatísticas.
          <StatisticsGrid>
            {/* Cartão de estatística: "Total de Consultas" */}
            <StatisticsCard
              title="Total de Consultas"
              value={statistics.totalAppointments}
              color={theme.colors.primary}
              subtitle="Todas as consultas"
            />
            {/* Cartão de estatística: "Consultas Confirmadas" */}
            <StatisticsCard
              title="Consultas Confirmadas"
              value={statistics.confirmedAppointments}
              color={theme.colors.success}
              subtitle={`${statistics.statusPercentages.confirmed.toFixed(1)}% do total`}
            />
            {/* Cartão de estatística: "Pacientes Ativos" */}
            <StatisticsCard
              title="Pacientes Ativos"
              value={statistics.totalPatients}
              color={theme.colors.secondary}
              subtitle="Pacientes únicos"
            />
            {/* Cartão de estatística: "Médicos Ativos" */}
            <StatisticsCard
              title="Médicos Ativos"
              value={statistics.totalDoctors}
              color={theme.colors.warning}
              subtitle="Médicos com consultas"
            />
          </StatisticsGrid>
        )}

        {/* Título da seção: "Especialidades Mais Procuradas" */}
        <SectionTitle>Especialidades Mais Procuradas</SectionTitle>
        {/* Renderização condicional: exibe a lista apenas se houver dados de estatísticas e especialidades. */}
        {statistics && Object.entries(statistics.specialties).length > 0 && (
          // Container para a lista de especialidades.
          <SpecialtyContainer>
            {/* Mapeia, ordena (da maior para a menor), e exibe as 3 especialidades mais procuradas. */}
            {Object.entries(statistics.specialties)
              .sort(([,a], [,b]) => b - a) // Ordena em ordem decrescente de contagem.
              .slice(0, 3) // Pega apenas os 3 primeiros itens.
              .map(([specialty, count]) => (
                // Item da lista para cada especialidade.
                <SpecialtyItem key={specialty}>
                  <SpecialtyName>{specialty}</SpecialtyName>
                  <SpecialtyCount>{count} consultas</SpecialtyCount>
                </SpecialtyItem>
              ))
            }
          </SpecialtyContainer>
        )}

        {/* Título da seção: "Últimas Consultas" */}
        <SectionTitle>Últimas Consultas</SectionTitle>
        {/* Renderização condicional baseada no estado de carregamento e na existência de consultas. */}
        {loading ? (
          // Exibe "Carregando dados..." enquanto os dados não chegam.
          <LoadingText>Carregando dados...</LoadingText>
        ) : appointments.length === 0 ? (
          // Exibe "Nenhuma consulta agendada" se a lista estiver vazia.
          <EmptyText>Nenhuma consulta agendada</EmptyText>
        ) : (
          // Mapeia a lista de consultas para renderizar um card para cada uma.
          appointments.map((appointment) => (
            // Card individual para cada consulta.
            <AppointmentCard key={appointment.id}>
              <ListItem.Content>
                {/* Nome do médico */}
                <ListItem.Title style={styles.doctorName as TextStyle}>
                  {appointment.doctorName}
                </ListItem.Title>
                {/* Especialidade da consulta */}
                <ListItem.Subtitle style={styles.specialty as TextStyle}>
                  {appointment.specialty}
                </ListItem.Subtitle>
                {/* Data e hora da consulta */}
                <Text style={styles.dateTime as TextStyle}>
                  {appointment.date} às {appointment.time}
                </Text>
                {/* Badge (etiqueta) colorida com o status da consulta. */}
                <StatusBadge status={appointment.status}>
                  <StatusText status={appointment.status}>
                    {getStatusText(appointment.status)}
                  </StatusText>
                </StatusBadge>
                {/* Renderização condicional: exibe os botões de ação apenas se a consulta estiver 'pendente'. */}
                {appointment.status === 'pending' && (
                  <ButtonContainer>
                    {/* Botão para confirmar a consulta. */}
                    <Button
                      title="Confirmar"
                      onPress={() => handleUpdateStatus(appointment.id, 'confirmed')}
                      containerStyle={styles.actionButton as ViewStyle}
                      buttonStyle={styles.confirmButton}
                    />
                    {/* Botão para cancelar a consulta. */}
                    <Button
                      title="Cancelar"
                      onPress={() => handleUpdateStatus(appointment.id, 'cancelled')}
                      containerStyle={styles.actionButton as ViewStyle}
                      buttonStyle={styles.cancelButton}
                    />
                  </ButtonContainer>
                )}
              </ListItem.Content>
            </AppointmentCard>
          ))
        )}

        {/* Botão para fazer logout da aplicação. */}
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

// Objeto de estilos para componentes que não são styled-components (como os de react-native-elements).
const styles = {
  scrollContent: {
    padding: 20,
  },
  button: {
    marginBottom: 20,
    width: '100%',
  },
  buttonStyle: {
    backgroundColor: theme.colors.primary,
    paddingVertical: 12,
  },
  logoutButton: {
    backgroundColor: theme.colors.error,
    paddingVertical: 12,
  },
  actionButton: {
    marginTop: 8,
    width: '48%',
  },
  confirmButton: {
    backgroundColor: theme.colors.success,
    paddingVertical: 8,
  },
  cancelButton: {
    backgroundColor: theme.colors.error,
    paddingVertical: 8,
  },
  doctorName: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.text,
  },
  specialty: {
    fontSize: 14,
    color: theme.colors.text,
    marginTop: 4,
  },
  dateTime: {
    fontSize: 14,
    color: theme.colors.text,
    marginTop: 4,
  },
};

// Componentes estilizados usando a biblioteca styled-components.

// Container principal da tela.
const Container = styled.View`
  flex: 1; /* Ocupa todo o espaço disponível. */
  background-color: ${theme.colors.background}; /* Define a cor de fundo. */
`;

// Componente para o título principal da tela.
const Title = styled.Text`
  font-size: 24px;
  font-weight: bold;
  color: ${theme.colors.text};
  margin-bottom: 20px;
  text-align: center;
`;

// Componente para títulos de seção (ex: "Estatísticas Gerais").
const SectionTitle = styled.Text`
  font-size: 20px;
  font-weight: bold;
  color: ${theme.colors.text};
  margin-bottom: 15px;
  margin-top: 10px;
`;

// Componente para o card de uma consulta.
const AppointmentCard = styled(ListItem)`
  background-color: ${theme.colors.background};
  border-radius: 8px;
  margin-bottom: 10px;
  padding: 15px;
  border-width: 1px;
  border-color: ${theme.colors.border};
`;

// Texto exibido durante o carregamento dos dados.
const LoadingText = styled.Text`
  text-align: center;
  color: ${theme.colors.text};
  font-size: 16px;
  margin-top: 20px;
`;

// Texto exibido quando não há consultas para mostrar.
const EmptyText = styled.Text`
  text-align: center;
  color: ${theme.colors.text};
  font-size: 16px;
  margin-top: 20px;
`;

// Badge (etiqueta) de status da consulta, com cor de fundo dinâmica.
const StatusBadge = styled.View<StyledProps>`
  background-color: ${(props: StyledProps) => getStatusColor(props.status) + '20'}; /* Cor com transparência. */
  padding: 4px 8px;
  border-radius: 4px;
  align-self: flex-start; /* Alinha à esquerda. */
  margin-top: 8px;
`;

// Texto dentro da badge, com cor dinâmica.
const StatusText = styled.Text<StyledProps>`
  color: ${(props: StyledProps) => getStatusColor(props.status)}; /* A cor do texto muda com o status. */
  font-size: 12px;
  font-weight: 500;
`;

// Container para os botões de "Confirmar" e "Cancelar".
const ButtonContainer = styled.View`
  flex-direction: row; /* Alinha os botões horizontalmente. */
  justify-content: space-between; /* Espaço entre os botões. */
  margin-top: 8px;
`;

// Grid que organiza os cartões de estatísticas.
const StatisticsGrid = styled.View`
  flex-direction: row; /* Alinha os itens na horizontal. */
  flex-wrap: wrap; /* Permite que os itens quebrem para a próxima linha. */
  justify-content: space-between;
  margin-bottom: 20px;
`;

// Container para a lista de especialidades.
const SpecialtyContainer = styled.View`
  background-color: ${theme.colors.white};
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 20px;
  border-width: 1px;
  border-color: ${theme.colors.border};
`;

// Item individual na lista de especialidades.
const SpecialtyItem = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom-width: 1px;
  border-bottom-color: ${theme.colors.border}20;
`;

// Texto com o nome da especialidade.
const SpecialtyName = styled.Text`
  font-size: 16px;
  font-weight: 500;
  color: ${theme.colors.text};
`;

// Texto com a contagem de consultas da especialidade.
const SpecialtyCount = styled.Text`
  font-size: 14px;
  color: ${theme.colors.primary};
  font-weight: 600;
`;

// Exporta o componente para que ele possa ser usado em outras partes do aplicativo (como no navegador de rotas).
export default AdminDashboardScreen;