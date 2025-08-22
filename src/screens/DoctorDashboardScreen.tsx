// --- IMPORTAÇÕES --- //
// Importações de bibliotecas e componentes necessários para a tela.
import React, { useState } from 'react'; // React e o hook useState para gerenciar o estado do componente.
import styled from 'styled-components/native'; // Biblioteca para estilização de componentes.
import { ScrollView, ViewStyle, TextStyle } from 'react-native'; // Componente de rolagem e tipos de estilo.
import { Button, ListItem, Text } from 'react-native-elements'; // Componentes de UI da biblioteca react-native-elements.
import { useAuth } from '../contexts/AuthContext'; // Hook para acessar o contexto de autenticação (usuário logado, função signOut).
import { useNavigation, useFocusEffect } from '@react-navigation/native'; // Hooks para navegação e para executar efeitos quando a tela está em foco.
import { NativeStackNavigationProp } from '@react-navigation/native-stack'; // Tipagem para a propriedade de navegação.
import { RootStackParamList } from '../types/navigation'; // Tipagem das rotas de navegação da aplicação.
import theme from '../styles/theme'; // Objeto com as cores e estilos padrão da aplicação.
import Header from '../components/Header'; // Componente de cabeçalho reutilizável.
import StatisticsCard from '../components/StatisticsCard'; // Componente para exibir cartões de estatísticas.
import AppointmentActionModal from '../components/AppointmentActionModal'; // Componente de modal para confirmar/cancelar consultas.
import { statisticsService, Statistics } from '../services/statistics'; // Serviço e tipo para buscar dados de estatísticas.
import { notificationService } from '../services/notifications'; // Serviço para enviar notificações.
import AsyncStorage from '@react-native-async-storage/async-storage'; // Biblioteca para armazenamento local de dados no dispositivo.

// --- TIPAGENS --- //

// Define a tipagem para as propriedades de navegação específicas desta tela.
type DoctorDashboardScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'DoctorDashboard'>;
};

// Interface que define a estrutura de um objeto de agendamento (consulta).
interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  date: string;
  time: string;
  specialty: string;
  status: 'pending' | 'confirmed' | 'cancelled';
}

// Interface para as propriedades de estilo que dependem do status da consulta.
interface StyledProps {
  status: string;
}

// --- FUNÇÕES AUXILIARES DE ESTILO --- //

// Função que retorna uma cor específica com base no status da consulta.
const getStatusColor = (status: string) => {
  switch (status) {
    case 'confirmed':
      return theme.colors.success; // Verde para 'confirmado'.
    case 'cancelled':
      return theme.colors.error;   // Vermelho para 'cancelado'.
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

const DoctorDashboardScreen: React.FC = () => {
  // --- HOOKS E ESTADOS --- //
  const { user, signOut } = useAuth(); // Obtém o usuário logado e a função de logout.
  const navigation = useNavigation<DoctorDashboardScreenProps['navigation']>(); // Obtém o objeto de navegação.

  // Estados para gerenciar os dados e a UI da tela.
  const [appointments, setAppointments] = useState<Appointment[]>([]); // Armazena a lista de consultas do médico.
  const [statistics, setStatistics] = useState<Partial<Statistics> | null>(null); // Armazena as estatísticas do médico.
  const [loading, setLoading] = useState(true); // Controla o indicador de carregamento.
  
  // Estados para controlar o modal de confirmação/cancelamento.
  const [modalVisible, setModalVisible] = useState(false); // Controla a visibilidade do modal.
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null); // Armazena a consulta selecionada para a ação.
  const [actionType, setActionType] = useState<'confirm' | 'cancel'>('confirm'); // Define o tipo de ação (confirmar ou cancelar).

  // --- FUNÇÕES DE LÓGICA --- //

  // Função assíncrona para carregar as consultas e estatísticas específicas do médico logado.
  const loadAppointments = async () => {
    try {
      // Carrega todas as consultas do AsyncStorage.
      const storedAppointments = await AsyncStorage.getItem('@MedicalApp:appointments');
      if (storedAppointments) {
        const allAppointments: Appointment[] = JSON.parse(storedAppointments);
        // Filtra a lista para obter apenas as consultas pertencentes ao médico logado.
        const doctorAppointments = allAppointments.filter(
          (appointment) => appointment.doctorId === user?.id
        );
        setAppointments(doctorAppointments); // Atualiza o estado com as consultas do médico.
      }

      // Carrega as estatísticas específicas do médico.
      if (user?.id) {
        const stats = await statisticsService.getDoctorStatistics(user.id);
        setStatistics(stats); // Atualiza o estado com as estatísticas.
      }
    } catch (error) {
      console.error('Erro ao carregar consultas:', error);
    } finally {
      setLoading(false); // Desativa o indicador de carregamento.
    }
  };
  
  // Função para abrir o modal, definindo a consulta selecionada e o tipo de ação.
  const handleOpenModal = (appointment: Appointment, action: 'confirm' | 'cancel') => {
    setSelectedAppointment(appointment);
    setActionType(action);
    setModalVisible(true);
  };
  
  // Função para fechar o modal e limpar a consulta selecionada.
  const handleCloseModal = () => {
    setModalVisible(false);
    setSelectedAppointment(null);
  };
  
  // Função chamada ao confirmar a ação no modal (seja confirmar ou cancelar a consulta).
  const handleConfirmAction = async (reason?: string) => {
    if (!selectedAppointment) return; // Retorna se nenhuma consulta estiver selecionada.

    try {
      const storedAppointments = await AsyncStorage.getItem('@MedicalApp:appointments');
      if (storedAppointments) {
        const allAppointments: Appointment[] = JSON.parse(storedAppointments);
        // Mapeia a lista de consultas e atualiza o status da consulta com o ID correspondente.
        const updatedAppointments = allAppointments.map(appointment => {
          if (appointment.id === selectedAppointment.id) {
            return { 
              ...appointment, 
              status: actionType === 'confirm' ? 'confirmed' : 'cancelled',
              ...(reason && { cancelReason: reason }) // Adiciona o motivo do cancelamento se houver.
            };
          }
          return appointment;
        });
        // Salva a lista atualizada de volta no AsyncStorage.
        await AsyncStorage.setItem('@MedicalApp:appointments', JSON.stringify(updatedAppointments));

        // Envia notificação para o paciente sobre a mudança de status.
        if (actionType === 'confirm') {
          await notificationService.notifyAppointmentConfirmed(selectedAppointment.patientId, selectedAppointment);
        } else {
          await notificationService.notifyAppointmentCancelled(selectedAppointment.patientId, selectedAppointment, reason);
        }

        loadAppointments(); // Recarrega os dados para refletir a mudança.
        handleCloseModal();   // Fecha o modal após a ação.
      }
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
    }
  };

  // Hook que executa a função loadAppointments toda vez que a tela entra em foco.
  useFocusEffect(
    React.useCallback(() => {
      loadAppointments();
    }, [])
  );

  // --- RENDERIZAÇÃO DO COMPONENTE (JSX) --- //
  return (
    // Componente raiz que ocupa toda a tela.
    <Container>
      {/* Componente de cabeçalho, exibido no topo da tela. */}
      <Header />
      {/* Container que permite a rolagem do conteúdo. */}
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Título principal da tela: "Minhas Consultas". */}
        <Title>Minhas Consultas</Title>
        
        {/* Botão que leva para a tela de perfil do médico. */}
        <Button
          title="Meu Perfil"
          onPress={() => navigation.navigate('Profile')}
          containerStyle={styles.button as ViewStyle}
          buttonStyle={styles.buttonStyle}
        />

        {/* Botão que leva para a tela de configurações. */}
        <Button
          title="Configurações"
          onPress={() => navigation.navigate('Settings')}
          containerStyle={styles.button as ViewStyle}
          buttonStyle={styles.settingsButton}
        />
        
        {/* Título da seção de estatísticas: "Minhas Estatísticas". */}
        <SectionTitle>Minhas Estatísticas</SectionTitle>
        {/* Renderização condicional: exibe o grid de estatísticas apenas se os dados foram carregados. */}
        {statistics && (
          // Grid que organiza os cartões de estatísticas.
          <StatisticsGrid>
            {/* Cartão de estatística: "Total de Consultas" */}
            <StatisticsCard
              title="Total de Consultas"
              value={statistics.totalAppointments || 0}
              color={theme.colors.primary}
              subtitle="Todas as consultas"
            />
            {/* Cartão de estatística: "Consultas Confirmadas" */}
            <StatisticsCard
              title="Consultas Confirmadas"
              value={statistics.confirmedAppointments || 0}
              color={theme.colors.success}
              subtitle={`${(statistics.statusPercentages?.confirmed || 0).toFixed(1)}% do total`}
            />
            {/* Cartão de estatística: "Pacientes Atendidos" */}
            <StatisticsCard
              title="Pacientes Atendidos"
              value={statistics.totalPatients || 0}
              color={theme.colors.secondary}
              subtitle="Pacientes únicos"
            />
            {/* Cartão de estatística: "Pendentes" */}
            <StatisticsCard
              title="Pendentes"
              value={statistics.pendingAppointments || 0}
              color={theme.colors.warning}
              subtitle="Aguardando confirmação"
            />
          </StatisticsGrid>
        )}
        
        {/* Título da seção da lista de consultas: "Minhas Consultas". */}
        <SectionTitle>Minhas Consultas</SectionTitle>
        {/* Renderização condicional baseada no estado de carregamento e na existência de consultas. */}
        {loading ? (
          // Exibe "Carregando consultas..." enquanto os dados não chegam.
          <LoadingText>Carregando consultas...</LoadingText>
        ) : appointments.length === 0 ? (
          // Exibe "Nenhuma consulta agendada" se a lista estiver vazia.
          <EmptyText>Nenhuma consulta agendada</EmptyText>
        ) : (
          // Mapeia a lista de consultas para renderizar um card para cada uma.
          appointments.map((appointment) => (
            // Card individual para cada consulta.
            <AppointmentCard key={appointment.id}>
              <ListItem.Content>
                {/* Nome do paciente da consulta. */}
                <ListItem.Title style={styles.patientName as TextStyle}>
                  Paciente: {appointment.patientName || 'Nome não disponível'}
                </ListItem.Title>
                {/* Data e hora da consulta. */}
                <ListItem.Subtitle style={styles.dateTime as TextStyle}>
                  {appointment.date} às {appointment.time}
                </ListItem.Subtitle>
                {/* Especialidade da consulta. */}
                <Text style={styles.specialty as TextStyle}>
                  {appointment.specialty}
                </Text>
                {/* Badge (etiqueta) colorida com o status da consulta. */}
                <StatusBadge status={appointment.status}>
                  <StatusText status={appointment.status}>
                    {getStatusText(appointment.status)}
                  </StatusText>
                </StatusBadge>
                {/* Exibe os botões de ação apenas se a consulta estiver 'pendente'. */}
                {appointment.status === 'pending' && (
                  <ButtonContainer>
                    {/* Botão para abrir o modal de confirmação. */}
                    <Button
                      title="Confirmar"
                      onPress={() => handleOpenModal(appointment, 'confirm')}
                      containerStyle={styles.actionButton as ViewStyle}
                      buttonStyle={styles.confirmButton}
                    />
                    {/* Botão para abrir o modal de cancelamento. */}
                    <Button
                      title="Cancelar"
                      onPress={() => handleOpenModal(appointment, 'cancel')}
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
          onPress={signOut}
          containerStyle={styles.button as ViewStyle}
          buttonStyle={styles.logoutButton}
        />

        {/* Renderização condicional do Modal. Ele só existe na árvore de componentes quando uma consulta é selecionada. */}
        {selectedAppointment && (
          // Componente Modal que aparece sobre a tela para confirmar ou cancelar.
          <AppointmentActionModal
            visible={modalVisible} // Controla se o modal está visível.
            onClose={handleCloseModal} // Função para fechar o modal.
            onConfirm={handleConfirmAction} // Função para executar a ação.
            actionType={actionType} // Informa ao modal se a ação é 'confirm' ou 'cancel'.
            appointmentDetails={{ // Passa os detalhes da consulta para serem exibidos no modal.
              patientName: selectedAppointment.patientName,
              doctorName: selectedAppointment.doctorName,
              date: selectedAppointment.date,
              time: selectedAppointment.time,
              specialty: selectedAppointment.specialty,
            }}
          />
        )}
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
  logoutButton: { backgroundColor: theme.colors.error, paddingVertical: 12 },
  settingsButton: { backgroundColor: theme.colors.secondary, paddingVertical: 12 },
  actionButton: { marginTop: 8, width: '48%' },
  confirmButton: { backgroundColor: theme.colors.success, paddingVertical: 8 },
  cancelButton: { backgroundColor: theme.colors.error, paddingVertical: 8 },
  dateTime: { fontSize: 16, fontWeight: '700', color: theme.colors.text },
  patientName: { fontSize: 16, fontWeight: '700', color: theme.colors.text },
  specialty: { fontSize: 14, fontWeight: '500', color: theme.colors.text },
};

// Componentes estilizados usando a biblioteca styled-components.

// Container principal da tela.
const Container = styled.View`
  flex: 1;
  background-color: ${theme.colors.background};
`;

// Componente para o título principal da tela.
const Title = styled.Text`
  font-size: 24px;
  font-weight: bold;
  color: ${theme.colors.text};
  margin-bottom: 20px;
  text-align: center;
`;

// Componente para títulos de seção.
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

// Texto exibido durante o carregamento.
const LoadingText = styled.Text`
  text-align: center;
  color: ${theme.colors.text};
  font-size: 16px;
  margin-top: 20px;
`;

// Texto exibido quando a lista de consultas está vazia.
const EmptyText = styled.Text`
  text-align: center;
  color: ${theme.colors.text};
  font-size: 16px;
  margin-top: 20px;
`;

// Badge (etiqueta) de status da consulta.
const StatusBadge = styled.View<StyledProps>`
  background-color: ${(props: StyledProps) => getStatusColor(props.status) + '20'}; /* Cor com transparência. */
  padding: 4px 8px;
  border-radius: 4px;
  align-self: flex-start;
  margin-top: 8px;
`;

// Texto dentro da badge de status.
const StatusText = styled.Text<StyledProps>`
  color: ${(props: StyledProps) => getStatusColor(props.status)};
  font-size: 12px;
  font-weight: 500;
`;

// Container para os botões de "Confirmar" e "Cancelar".
const ButtonContainer = styled.View`
  flex-direction: row;
  justify-content: space-between;
  margin-top: 8px;
`;

// Grid que organiza os cartões de estatísticas.
const StatisticsGrid = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: space-between;
  margin-bottom: 20px;
`;

// Exporta o componente para ser usado em outras partes da aplicação.
export default DoctorDashboardScreen;