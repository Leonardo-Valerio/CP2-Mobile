// ====== IMPORTS DE DEPENDÊNCIAS E COMPONENTES ======
import React, { useEffect, useState } from 'react'; // React e hooks para gerenciar o estado e ciclo de vida do componente.
import styled from 'styled-components/native'; // Biblioteca para criar componentes com estilos CSS-in-JS.
import { FlatList, RefreshControl, TouchableOpacity } from 'react-native'; // Componentes nativos do React Native: FlatList para listas otimizadas, RefreshControl para a função "puxar para atualizar", e TouchableOpacity para criar áreas clicáveis.
import { Button, Icon } from 'react-native-elements'; // Componentes de UI prontos da biblioteca react-native-elements.
import { FontAwesome } from '@expo/vector-icons'; // Biblioteca de ícones para uso na interface.
import { HeaderContainer, HeaderTitle } from '../components/Header'; // Componentes personalizados para o cabeçalho da tela.
import theme from '../styles/theme'; // Importa o objeto de tema com cores, fontes e espaçamentos padronizados.
import { NativeStackNavigationProp } from '@react-navigation/native-stack'; // Tipagem para a propriedade de navegação, garantindo segurança de tipos ao navegar.
import AsyncStorage from '@react-native-async-storage/async-storage'; // API para armazenamento local de dados no dispositivo do usuário.
import { Appointment } from '../types/appointments'; // Importa a interface de tipo para um objeto de consulta.
import { Doctor } from '../types/doctors'; // Importa a interface de tipo para um objeto de médico.
import { RootStackParamList } from '../types/navigation'; // Importa a tipagem de todas as rotas da aplicação.
import { useFocusEffect } from '@react-navigation/native'; // Hook que executa um efeito sempre que a tela entra em foco.

// ====== TIPAGEM DAS PROPS DA TELA ======
// Define o tipo das propriedades que o componente HomeScreen recebe, especificamente a prop de navegação.
type HomeScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Home'>;
};

// ====== LISTA MOCKADA DE MÉDICOS ======
// Uma lista de médicos estática (mock) para fins de desenvolvimento.
// Em um aplicativo real, esses dados seriam buscados de uma API.
const doctors: Doctor[] = [
  {
    id: '1',
    name: 'Dr. João Silva',
    specialty: 'Cardiologista',
    image: 'https://mighty.tools/mockmind-api/content/human/91.jpg',
  },
  {
    id: '2',
    name: 'Dra. Maria Santos',
    specialty: 'Dermatologista',
    image: 'https://mighty.tools/mockmind-api/content/human/97.jpg',
  },
  {
    id: '3',
    name: 'Dr. Pedro Oliveira',
    specialty: 'Oftalmologista',
    image: 'https://mighty.tools/mockmind-api/content/human/79.jpg',
  },
];

// ====== COMPONENTE PRINCIPAL DA TELA ======
const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  // --- ESTADOS DO COMPONENTE ---
  // Estado para armazenar a lista de consultas que será exibida na tela.
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  // Estado para controlar a animação de "puxar para atualizar" da lista.
  const [refreshing, setRefreshing] = useState(false);

  // --- FUNÇÕES DE LÓGICA ---
  // Função assíncrona para carregar as consultas salvas no armazenamento local.
  const loadAppointments = async () => {
    try {
      const storedAppointments = await AsyncStorage.getItem('appointments');
      // Se houver consultas salvas, converte a string JSON de volta para um array e atualiza o estado.
      if (storedAppointments) {
        setAppointments(JSON.parse(storedAppointments));
      }
    } catch (error) {
      console.error('Erro ao carregar consultas:', error);
    }
  };

  // Hook que executa a função `loadAppointments` toda vez que a tela é focada.
  // Isso garante que a lista de consultas seja sempre a mais recente.
  useFocusEffect(
    React.useCallback(() => {
      loadAppointments();
    }, [])
  );

  // Função chamada quando o usuário "puxa para baixo" a lista de consultas.
  const onRefresh = async () => {
    setRefreshing(true); // Ativa o indicador visual de atualização.
    await loadAppointments(); // Recarrega os dados.
    setRefreshing(false); // Desativa o indicador visual.
  };

  // Função auxiliar para encontrar as informações de um médico a partir do seu ID.
  const getDoctorInfo = (doctorId: string): Doctor | undefined => {
    return doctors.find(doctor => doctor.id === doctorId);
  };

  // --- FUNÇÃO DE RENDERIZAÇÃO PARA CADA ITEM DA LISTA ---
  // Define como cada item (consulta) da lista deve ser renderizado visualmente.
  const renderAppointment = ({ item }: { item: Appointment }) => {
    const doctor = getDoctorInfo(item.doctorId); // Busca os dados do médico associado à consulta.
    
    // Retorna o JSX que representa um card de consulta.
    return (
      // Componente do card que agrupa todas as informações da consulta.
      <AppointmentCard>
        {/* Exibe a foto do médico. */}
        <DoctorImage source={{ uri: doctor?.image || 'https://via.placeholder.com/100' }} />
        
        {/* Container para as informações textuais da consulta. */}
        <InfoContainer>
          {/* Exibe o nome do médico. */}
          <DoctorName>{doctor?.name || 'Médico não encontrado'}</DoctorName>
          {/* Exibe a especialidade do médico. */}
          <DoctorSpecialty>{doctor?.specialty || 'Especialidade não encontrada'}</DoctorSpecialty>
          {/* Exibe a data e a hora da consulta. */}
          <DateTime>{new Date(item.date).toLocaleDateString()} - {item.time}</DateTime>
          {/* Exibe a descrição ou motivo da consulta. */}
          <Description>{item.description}</Description>
          {/* Exibe o status da consulta (Pendente ou Confirmado) com cores diferentes. */}
          <Status status={item.status}>
            {item.status === 'pending' ? 'Pendente' : 'Confirmado'}
          </Status>
          {/* Container para os botões de ação (editar e excluir). */}
          <ActionButtons>
            <ActionButton>
              <Icon name="edit" type="material" size={20} color={theme.colors.primary} />
            </ActionButton>
            <ActionButton>
              <Icon name="delete" type="material" size={20} color={theme.colors.error} />
            </ActionButton>
          </ActionButtons>
        </InfoContainer>
      </AppointmentCard>
    );
  };

  // ====== RETORNO DA INTERFACE VISUAL DA TELA ======
  return (
    // Container principal que ocupa toda a tela.
    <Container>
      {/* Cabeçalho da tela com o título "Minhas Consultas". */}
      <HeaderContainer>
        <HeaderTitle>Minhas Consultas</HeaderTitle>
      </HeaderContainer>

      {/* Corpo principal da tela, com padding. */}
      <Content>
        {/* Botão grande e destacado para agendar uma nova consulta. */}
        <Button
          title="Agendar Nova Consulta"
          icon={
            <FontAwesome
              name="calendar-plus-o"
              size={20}
              color="white"
              style={{ marginRight: 8 }}
            />
          }
          buttonStyle={{
            backgroundColor: theme.colors.primary,
            borderRadius: 8,
            padding: 12,
            marginBottom: theme.spacing.medium
          }}
          // Ao ser pressionado, navega para a tela 'CreateAppointment'.
          onPress={() => navigation.navigate('CreateAppointment')}
        />

        {/* Componente FlatList que renderiza a lista de consultas de forma otimizada. */}
        <AppointmentList
          data={appointments} // Fornece o array de dados para a lista.
          keyExtractor={(item: Appointment) => item.id} // Define uma chave única para cada item.
          renderItem={renderAppointment} // Especifica a função que renderiza cada item.
          refreshControl={
            // Habilita a funcionalidade de "puxar para atualizar".
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            // Componente a ser exibido se a lista de consultas estiver vazia.
            <EmptyText>Nenhuma consulta agendada</EmptyText>
          }
        />
      </Content>
    </Container>
  );
};

// ====== ESTILIZAÇÃO DOS COMPONENTES VISUAIS ======

// Container principal que preenche toda a tela.
const Container = styled.View`
  flex: 1;
  background-color: ${theme.colors.background};
`;

// Container para o conteúdo principal da tela, com espaçamento interno.
const Content = styled.View`
  flex: 1;
  padding: ${theme.spacing.medium}px;
`;

// Estilização do componente FlatList.
const AppointmentList = styled(FlatList)``;

// Estilização do card que representa uma consulta na lista.
const AppointmentCard = styled.View`
  background-color: ${theme.colors.white};
  border-radius: 8px;
  padding: ${theme.spacing.medium}px;
  margin-bottom: ${theme.spacing.medium}px;
  flex-direction: row; // Alinha a imagem e as informações lado a lado.
  align-items: center; // Centraliza os itens verticalmente.
  elevation: 2; // Sombra para Android.
  shadow-color: #000; // Sombra para iOS.
  shadow-opacity: 0.1;
  shadow-radius: 4px;
  shadow-offset: 0px 2px;
`;

// Estilização da imagem do médico (circular).
const DoctorImage = styled.Image`
  width: 60px;
  height: 60px;
  border-radius: 30px; // Metade da largura/altura para criar um círculo perfeito.
  margin-right: ${theme.spacing.medium}px;
`;

// Container para os textos de informação dentro do card.
const InfoContainer = styled.View`
  flex: 1; // Ocupa todo o espaço restante no card.
`;

// Estilização do nome do médico.
const DoctorName = styled.Text`
  font-size: ${theme.typography.subtitle.fontSize}px;
  font-weight: ${theme.typography.subtitle.fontWeight};
  color: ${theme.colors.text};
`;

// Estilização da especialidade do médico.
const DoctorSpecialty = styled.Text`
  font-size: ${theme.typography.body.fontSize}px;
  color: ${theme.colors.text};
  opacity: 0.8;
  margin-bottom: 4px;
`;

// Estilização do texto de data e hora.
const DateTime = styled.Text`
  font-size: ${theme.typography.body.fontSize}px;
  color: ${theme.colors.primary};
  margin-top: 4px;
`;

// Estilização do texto de descrição da consulta.
const Description = styled.Text`
  font-size: ${theme.typography.body.fontSize}px;
  color: ${theme.colors.text};
  opacity: 0.8;
  margin-top: 4px;
`;

// Estilização do texto de status, que muda de cor com base na propriedade 'status'.
const Status = styled.Text<{ status: string }>`
  font-size: ${theme.typography.body.fontSize}px;
  color: ${(props) => props.status === 'pending' ? theme.colors.error : theme.colors.success};
  margin-top: 4px;
  font-weight: bold;
`;

// Container que alinha os botões de ação (editar/excluir) à direita.
const ActionButtons = styled.View`
  flex-direction: row;
  justify-content: flex-end;
  margin-top: ${theme.spacing.small}px;
`;

// Componente de botão clicável para as ações.
const ActionButton = styled(TouchableOpacity)`
  padding: ${theme.spacing.small}px;
  margin-left: ${theme.spacing.small}px;
`;

// Texto exibido quando a lista de consultas está vazia.
const EmptyText = styled.Text`
  text-align: center;
  color: ${theme.colors.text};
  opacity: 0.6;
  margin-top: ${theme.spacing.large}px;
`;

// Exporta o componente HomeScreen para ser utilizado pelo sistema de navegação.
export default HomeScreen;