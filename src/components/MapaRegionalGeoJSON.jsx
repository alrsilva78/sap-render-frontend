// src/components/MapaRegionalGeoJSON.jsx - COM CARD DE CANCELADOS E FILTRO - CARDS MENORES
import React, { useMemo } from 'react';
import {
  Box,
  Paper,
  Typography,
  Chip,
  Grid,
  Drawer,
  IconButton,
  Divider,
} from '@mui/material';
import {
  Close as CloseIcon,
  TrendingUp as TrendingUpIcon,
  CheckCircle as CheckCircleIcon,
  Pending as PendingIcon,
  Cancel as CancelIcon,
  LocationOn as LocationOnIcon,
  ZoomIn as ZoomInIcon,
  ZoomOut as ZoomOutIcon,
  Streetview as StreetviewIcon,
} from '@mui/icons-material';
import { MapContainer, TileLayer, Marker, Popup, useMap, LayersControl, Tooltip as MapTooltip } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const { BaseLayer } = LayersControl;

// Correção dos ícones padrão do Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Coordenadas dos bairros
const getCoordenadasBairro = (nomeBairro) => {
  const coordenadas = {
    'Centro': { lat: -22.7620, lng: -43.3990 },
    'Jardim Redentor': { lat: -22.7565, lng: -43.4060 },
    'Santa Amélia': { lat: -22.7545, lng: -43.3940 },
    'Heliópolis': { lat: -22.7600, lng: -43.3880 },
    'Lote XV': { lat: -22.7515, lng: -43.3840 },
    'Areia Branca': { lat: -22.7640, lng: -43.3790 },
    'Vila São João': { lat: -22.7670, lng: -43.3760 },
    'Parque São José': { lat: -22.7720, lng: -43.4070 },
    'Parque dos Ferreiras': { lat: -22.7740, lng: -43.4120 },
    'Wona': { lat: -22.7700, lng: -43.3920 },
    'Santo Antônio': { lat: -22.7750, lng: -43.3970 },
    'Nova Aurora': { lat: -22.7495, lng: -43.3830 },
    'Parque São Vicente': { lat: -22.7600, lng: -43.4160 },
    'Vila Operária': { lat: -22.7640, lng: -43.4210 },
    'Andrade Araújo': { lat: -22.7790, lng: -43.4040 },
    'Colúmbia': { lat: -22.7560, lng: -43.4110 },
    'Santa Tereza': { lat: -22.7690, lng: -43.4000 },
    'Palmeiras': { lat: -22.7720, lng: -43.3860 },
    'Nova Piam': { lat: -22.7770, lng: -43.3970 },
    'São Bernardo': { lat: -22.7540, lng: -43.3840 },
    'Parque Aidê': { lat: -22.7665, lng: -43.3820 }
  };
  return coordenadas[nomeBairro] || { lat: -22.7640, lng: -43.3992 };
};

const createCustomIcon = (tipo, isConcluido, isCancelado) => {
  const tamanho = 38;
  const iconesPorTipo = {
    'iluminacao': '💡', 'iluminacao publica': '💡', 'iluminacao pública': '💡',
    'asfalto': '🛣️', 'tapa_buraco': '🕳️', 'tapa buraco': '🕳️',
    'coleta_lixo': '🗑️', 'coleta de lixo': '🗑️',
    'saneamento': '💧', 'poda': '🌳', 'default': '📍'
  };
  const icone = iconesPorTipo[tipo?.toLowerCase()] || iconesPorTipo.default;
  
  let corBorda = '#0066CC';
  let statusBorder = `2px solid ${corBorda}`;
  
  if (isCancelado) {
    corBorda = '#f44336';
    statusBorder = `2px solid ${corBorda}`;
  } else if (isConcluido) {
    corBorda = '#4CAF50';
    statusBorder = `3px solid ${corBorda}`;
  }
  
  return L.divIcon({
    html: `
      <div style="position: relative; width: ${tamanho}px; height: ${tamanho}px; display: flex; align-items: center; justify-content: center;">
        <div style="position: absolute; bottom: -5px; left: 50%; transform: translateX(-50%); width: 25px; height: 8px; background: rgba(0,0,0,0.3); border-radius: 50%; filter: blur(2px);"></div>
        <div style="position: relative; width: ${tamanho}px; height: ${tamanho}px; background: white; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); box-shadow: 0 2px 8px rgba(0,0,0,0.25); border: ${statusBorder}; display: flex; align-items: center; justify-content: center;">
          <div style="transform: rotate(45deg); text-align: center; font-size: 18px; font-weight: bold;">${icone}</div>
        </div>
        <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 26px; height: 26px; background: white; border-radius: 50%; pointer-events: none;"></div>
        ${isConcluido === true && !isCancelado ? '<div style="position: absolute; bottom: -5px; right: -5px; background: #4CAF50; color: white; border-radius: 50%; width: 16px; height: 16px; display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: bold; border: 2px solid white; box-shadow: 0 1px 3px rgba(0,0,0,0.2);">✓</div>' : ''}
        ${isCancelado ? '<div style="position: absolute; bottom: -5px; right: -5px; background: #f44336; color: white; border-radius: 50%; width: 16px; height: 16px; display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: bold; border: 2px solid white; box-shadow: 0 1px 3px rgba(0,0,0,0.2);">✗</div>' : ''}
      </div>
    `,
    className: 'google-maps-marker',
    iconSize: [tamanho, tamanho],
    iconAnchor: [tamanho/2, tamanho],
    popupAnchor: [0, -tamanho],
    tooltipAnchor: [0, -tamanho],
  });
};

const MapControls = () => {
  const map = useMap();
  return (
    <Box sx={{ position: 'absolute', bottom: 20, right: 10, zIndex: 1000, display: 'flex', flexDirection: 'column', gap: 1, backgroundColor: 'white', borderRadius: 2, boxShadow: '0 2px 10px rgba(0,0,0,0.2)', padding: '4px' }}>
      <IconButton size="small" onClick={() => map.zoomIn()} sx={{ backgroundColor: 'white', '&:hover': { backgroundColor: '#f0f0f0' } }}>
        <ZoomInIcon fontSize="small" />
      </IconButton>
      <Divider sx={{ my: 0.5 }} />
      <IconButton size="small" onClick={() => map.zoomOut()} sx={{ backgroundColor: 'white', '&:hover': { backgroundColor: '#f0f0f0' } }}>
        <ZoomOutIcon fontSize="small" />
      </IconButton>
    </Box>
  );
};

const MapaRegionalGeoJSON = ({ dados, onBairroClick }) => {
  const [selectedBairro, setSelectedBairro] = React.useState(null);
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [filtroTipo, setFiltroTipo] = React.useState('todos');
  const [filtroStatus, setFiltroStatus] = React.useState('todos');

  // ========== PONTOS REAIS VINDOS DO BACKEND ==========
  const pontos = useMemo(() => {
    // PRIORIDADE 1: Usar pontos reais do backend (com endereços verdadeiros)
    if (dados?.pontos && Array.isArray(dados.pontos) && dados.pontos.length > 0) {
      return dados.pontos.map((ponto, idx) => {
        const coords = getCoordenadasBairro(ponto.bairro);
        
        // Pequena variação para não sobrepor os marcadores
        const variacaoLat = ((idx * 37) % 100) / 10000 - 0.005;
        const variacaoLng = ((idx * 73) % 100) / 10000 - 0.005;
        
        // Detecção robusta de conclusão
        let isConcluido = false;
        let isCancelado = false;
        
        // Verificar status do ponto
        if (ponto.status) {
          const statusUpper = String(ponto.status).toUpperCase();
          if (statusUpper === 'CONCLUIDO' || statusUpper === 'FINALIZADO' || statusUpper === 'CONCLUÍDO' || statusUpper === 'ATENDIDA') {
            isConcluido = true;
          }
          if (statusUpper === 'CANCELADO' || statusUpper === 'CANCELADA') {
            isCancelado = true;
          }
        }
        
        // Verificar campo concluido
        if (ponto.concluido === true || ponto.concluido === 'true' || ponto.concluido === 1) {
          isConcluido = true;
        }
        
        // Verificar campo cancelado
        if (ponto.cancelado === true || ponto.cancelado === 'true' || ponto.cancelado === 1) {
          isCancelado = true;
        }
        
        // Verificar se tem data de conclusão
        if (ponto.dataConclusao || ponto.concluido_em) {
          isConcluido = true;
        }
        
        return {
          id: ponto.id || `${ponto.bairro}-${idx}`,
          bairro: ponto.bairro,
          lat: coords.lat + variacaoLat,
          lng: coords.lng + variacaoLng,
          tipo: ponto.tipo || 'default',
          isConcluido: isConcluido,
          isCancelado: isCancelado,
          statusText: isCancelado ? 'cancelado' : (isConcluido ? 'concluido' : 'pendente'),
          endereco: ponto.endereco || `${ponto.rua || 'Endereço'}, ${ponto.numero || 's/n'} - ${ponto.bairro}`,
          rua: ponto.rua || 'Endereço não informado',
          numero: ponto.numero || 's/n',
          data: ponto.data || new Date().toISOString(),
          quantidade: 1,
        };
      });
    }
    
    // PRIORIDADE 2: Fallback - Gerar pontos a partir dos dados agregados das regiões
    if (!dados?.regioes) return [];
    
    const pontosGerados = [];
    let idCounter = 0;
    
    dados.regioes.forEach(regiao => {
      const totalSolicitacoes = regiao.total || 0;
      if (totalSolicitacoes === 0) return;
      
      const centro = getCoordenadasBairro(regiao.nome);
      const tipos = regiao.tipos || {};
      const percentualConclusao = regiao.percentualConclusao || 0;
      
      Object.entries(tipos).forEach(([tipo, quantidade]) => {
        if (quantidade === 0) return;
        const quantidadeConcluida = Math.round(quantidade * (percentualConclusao / 100));
        const numPontos = Math.min(quantidade, 15);
        
        for (let i = 0; i < numPontos; i++) {
          const angle = (idCounter * 37) % 360;
          const distance = 0.0005 + (i * 0.0001);
          const lat = centro.lat + Math.cos(angle * Math.PI / 180) * distance;
          const lng = centro.lng + Math.sin(angle * Math.PI / 180) * distance;
          const isConcluido = i < quantidadeConcluida;
          
          pontosGerados.push({
            id: `${regiao.nome}-${tipo}-${i}-${idCounter++}`,
            bairro: regiao.nome,
            lat, lng,
            tipo: tipo,
            quantidade: quantidade,
            isConcluido: isConcluido,
            isCancelado: false,
            statusText: isConcluido ? 'concluido' : 'pendente',
            endereco: `Região ${regiao.nome} - ${tipo}`,
            rua: `Região ${regiao.nome}`,
            numero: 's/n',
            data: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
          });
        }
      });
    });
    return pontosGerados;
  }, [dados]);

  // FILTRO CORRIGIDO - Incluindo cancelados
  const pontosFiltrados = useMemo(() => {
    return pontos.filter(p => {
      // Filtro por tipo
      if (filtroTipo !== 'todos' && p.tipo !== filtroTipo) return false;
      
      // Filtro por status
      if (filtroStatus === 'concluido') {
        return p.isConcluido === true && p.isCancelado === false;
      }
      if (filtroStatus === 'pendente') {
        return p.isConcluido === false && p.isCancelado === false;
      }
      if (filtroStatus === 'cancelado') {
        return p.isCancelado === true;
      }
      
      return true;
    });
  }, [pontos, filtroTipo, filtroStatus]);

  // Estatísticas baseadas nos pontos
  const totalConcluidosReal = dados?.totalConcluidos || pontos.filter(p => p.isConcluido === true && p.isCancelado === false).length;
  const totalCanceladosReal = pontos.filter(p => p.isCancelado === true).length;
  const totalPendentesReal = (dados?.totalGeral || pontos.length) - totalConcluidosReal - totalCanceladosReal;
  const tiposUnicos = ['todos', ...new Set(pontos.map(p => p.tipo).filter(t => t && t !== 'default'))];
  const totalSolicitacoes = dados?.totalGeral || pontos.length;

  // Função para calcular estatísticas reais de um bairro baseado nos pontos
  const calcularEstatisticasBairro = (nomeBairro, pontosArray) => {
    const pontosDoBairro = pontosArray.filter(p => p.bairro === nomeBairro);
    
    const totaisPorTipo = {};
    pontosDoBairro.forEach(p => {
      const tipo = p.tipo;
      if (!totaisPorTipo[tipo]) {
        totaisPorTipo[tipo] = { total: 0, concluidos: 0, cancelados: 0 };
      }
      totaisPorTipo[tipo].total++;
      if (p.isConcluido && !p.isCancelado) totaisPorTipo[tipo].concluidos++;
      if (p.isCancelado) totaisPorTipo[tipo].cancelados++;
    });
    
    const concluidos = pontosDoBairro.filter(p => p.isConcluido && !p.isCancelado).length;
    const cancelados = pontosDoBairro.filter(p => p.isCancelado).length;
    const pendentes = pontosDoBairro.length - concluidos - cancelados;
    
    return { totaisPorTipo, concluidos, cancelados, pendentes, total: pontosDoBairro.length };
  };

  // Corrigir o objeto do bairro selecionado para usar dados reais
  const handleMarkerClick = (ponto) => {
    const estatisticas = calcularEstatisticasBairro(ponto.bairro, pontos);
    const bairroData = dados?.regioes?.find(r => r.nome === ponto.bairro) || {};
    
    setSelectedBairro({ 
      ...bairroData, 
      nome: ponto.bairro, 
      pontoAtual: ponto,
      ...estatisticas
    }); 
    setDrawerOpen(true); 
    if (onBairroClick) onBairroClick(ponto.bairro);
  };

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>🗺️ Mapa de Solicitações - Belford Roxo</Typography>
        
        {/* Cards menores e alinhados na mesma linha (5 cards) */}
        <Grid container spacing={1} sx={{ mb: 2 }}>
          <Grid item xs={6} sm={2.4}>
            <Paper sx={{ p: 1, textAlign: 'center', bgcolor: '#E3F2FD' }}>
              <LocationOnIcon color="primary" sx={{ fontSize: 20 }} />
              <Typography variant="body1" fontWeight="bold">{dados?.regioes?.length || 0}</Typography>
              <Typography variant="caption">Bairros</Typography>
            </Paper>
          </Grid>
          <Grid item xs={6} sm={2.4}>
            <Paper sx={{ p: 1, textAlign: 'center', bgcolor: '#E8F5E9' }}>
              <TrendingUpIcon color="success" sx={{ fontSize: 20 }} />
              <Typography variant="body1" fontWeight="bold">{totalSolicitacoes.toLocaleString()}</Typography>
              <Typography variant="caption">Total</Typography>
            </Paper>
          </Grid>
          <Grid item xs={6} sm={2.4}>
            <Paper sx={{ p: 1, textAlign: 'center', bgcolor: '#C8E6C9' }}>
              <CheckCircleIcon color="success" sx={{ fontSize: 20 }} />
              <Typography variant="body1" fontWeight="bold" color="success.main">{totalConcluidosReal.toLocaleString()}</Typography>
              <Typography variant="caption">Concluídos</Typography>
            </Paper>
          </Grid>
          <Grid item xs={6} sm={2.4}>
            <Paper sx={{ p: 1, textAlign: 'center', bgcolor: '#FFF3E0' }}>
              <PendingIcon color="warning" sx={{ fontSize: 20 }} />
              <Typography variant="body1" fontWeight="bold" color="warning.main">{totalPendentesReal.toLocaleString()}</Typography>
              <Typography variant="caption">Pendentes</Typography>
            </Paper>
          </Grid>
          <Grid item xs={6} sm={2.4}>
            <Paper sx={{ p: 1, textAlign: 'center', bgcolor: '#FFEBEE' }}>
              <CancelIcon color="error" sx={{ fontSize: 20 }} />
              <Typography variant="body1" fontWeight="bold" color="error.main">{totalCanceladosReal.toLocaleString()}</Typography>
              <Typography variant="caption">Cancelados</Typography>
            </Paper>
          </Grid>
        </Grid>

        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center', mb: 2 }}>
          <Typography variant="subtitle2">Filtrar por tipo:</Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {tiposUnicos.map(tipo => (
              <Chip 
                key={tipo} 
                label={tipo === 'todos' ? 'Todos' : tipo} 
                onClick={() => setFiltroTipo(tipo)} 
                color={filtroTipo === tipo ? 'primary' : 'default'} 
                variant={filtroTipo === tipo ? 'filled' : 'outlined'} 
                sx={{ cursor: 'pointer' }} 
              />
            ))}
          </Box>
          <Typography variant="subtitle2">Status:</Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Chip 
              label="Todos" 
              onClick={() => setFiltroStatus('todos')} 
              color={filtroStatus === 'todos' ? 'primary' : 'default'} 
              variant={filtroStatus === 'todos' ? 'filled' : 'outlined'}
              sx={{ cursor: 'pointer' }} 
            />
            <Chip 
              label="✓ Concluídos" 
              onClick={() => setFiltroStatus('concluido')} 
              color={filtroStatus === 'concluido' ? 'success' : 'default'} 
              variant={filtroStatus === 'concluido' ? 'filled' : 'outlined'}
              sx={{ cursor: 'pointer' }} 
            />
            <Chip 
              label="⏳ Pendentes" 
              onClick={() => setFiltroStatus('pendente')} 
              color={filtroStatus === 'pendente' ? 'warning' : 'default'} 
              variant={filtroStatus === 'pendente' ? 'filled' : 'outlined'}
              sx={{ cursor: 'pointer' }} 
            />
            <Chip 
              label="✗ Cancelados" 
              onClick={() => setFiltroStatus('cancelado')} 
              color={filtroStatus === 'cancelado' ? 'error' : 'default'} 
              variant={filtroStatus === 'cancelado' ? 'filled' : 'outlined'}
              sx={{ cursor: 'pointer' }} 
            />
          </Box>
        </Box>
        
        <Typography variant="caption" color="textSecondary">
          🗺️ Exibindo {pontosFiltrados.length} de {pontos.length} solicitações
          {filtroStatus === 'concluido' && ' (✅ apenas concluídas)'}
          {filtroStatus === 'pendente' && ' (⏳ apenas pendentes)'}
          {filtroStatus === 'cancelado' && ' (✗ apenas canceladas)'}
          {filtroTipo !== 'todos' && ` (tipo: ${filtroTipo})`}
        </Typography>
      </Box>

      <Paper sx={{ borderRadius: 3, overflow: 'hidden', boxShadow: 3, position: 'relative' }}>
        <MapContainer center={[-22.7640, -43.3992]} zoom={13} style={{ height: '600px', width: '100%' }} zoomControl={false} scrollWheelZoom={true}>
          <LayersControl position="topright">
            <BaseLayer name="Satélite" checked>
              <TileLayer attribution='&copy; <a href="https://www.google.com/maps">Google Maps</a>' url="https://{s}.google.com/vt/lyrs=s&x={x}&y={y}&z={z}" subdomains={['mt0', 'mt1', 'mt2', 'mt3']} />
            </BaseLayer>
            <BaseLayer name="Mapa">
              <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            </BaseLayer>
            <BaseLayer name="Trânsito">
              <TileLayer attribution='&copy; <a href="https://www.google.com/maps">Google Maps</a>' url="https://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}" subdomains={['mt0', 'mt1', 'mt2', 'mt3']} />
            </BaseLayer>
          </LayersControl>
          <MapControls />
          {pontosFiltrados.map((ponto) => (
            <Marker 
              key={ponto.id} 
              position={[ponto.lat, ponto.lng]} 
              icon={createCustomIcon(ponto.tipo, ponto.isConcluido, ponto.isCancelado)} 
              eventHandlers={{
                click: () => handleMarkerClick(ponto),
              }}
            >
              <MapTooltip sticky direction="top" offset={[0, -20]} opacity={0.95}>
                <div style={{ fontFamily: 'Arial, sans-serif', padding: '10px 14px', minWidth: '260px', backgroundColor: 'rgba(0,0,0,0.9)', borderRadius: '10px', color: 'white', backdropFilter: 'blur(8px)', boxShadow: '0 4px 15px rgba(0,0,0,0.3)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', borderBottom: '1px solid #444', paddingBottom: '6px' }}>
                    <StreetviewIcon sx={{ fontSize: '18px', color: '#FF9800' }} />
                    <strong style={{ fontSize: '15px', color: '#FF9800' }}>{ponto.bairro}</strong>
                    <Chip 
                      label={ponto.isCancelado ? '✗ Cancelado' : (ponto.isConcluido ? '✓ Concluído' : '⏳ Pendente')} 
                      size="small" 
                      sx={{ bgcolor: ponto.isCancelado ? '#f44336' : (ponto.isConcluido ? '#4CAF50' : '#FF9800'), color: 'white', height: '22px', fontSize: '11px', fontWeight: 'bold' }} 
                    />
                  </div>
                  <div style={{ marginBottom: '10px', backgroundColor: 'rgba(255,255,255,0.1)', padding: '6px 8px', borderRadius: '6px' }}>
                    <div style={{ fontSize: '13px', marginBottom: '3px', color: '#ccc' }}>📍 <strong style={{ color: 'white' }}>Endereço:</strong></div>
                    <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#FF9800' }}>{ponto.rua}, {ponto.numero}</div>
                    <div style={{ fontSize: '12px', color: '#ccc', marginTop: '3px' }}>{ponto.bairro}, Belford Roxo - RJ</div>
                  </div>
                  <div style={{ fontSize: '12px', marginBottom: '6px' }}>📌 Tipo: <strong>{ponto.tipo === 'default' ? 'Solicitação Geral' : ponto.tipo}</strong></div>
                  <div style={{ fontSize: '11px', color: '#aaa', marginTop: '8px', borderTop: '1px solid #444', paddingTop: '6px' }}>📅 Registrado em: {new Date(ponto.data).toLocaleDateString('pt-BR')}</div>
                  <div style={{ fontSize: '11px', color: '#FF9800', marginTop: '6px', textAlign: 'center' }}>💡 Clique para estatísticas completas</div>
                </div>
              </MapTooltip>
              <Popup>
                <div style={{ minWidth: '250px', fontFamily: 'Arial, sans-serif' }}>
                  <div style={{ backgroundColor: ponto.isCancelado ? '#f44336' : (ponto.isConcluido ? '#4CAF50' : '#FF9800'), color: 'white', padding: '10px', margin: '-12px -12px 12px -12px', borderRadius: '4px 4px 0 0' }}>
                    <strong style={{ fontSize: '16px' }}>{ponto.bairro}</strong>
                    <span style={{ float: 'right' }}>{ponto.isCancelado ? '✗ Cancelado' : (ponto.isConcluido ? '✓ Concluído' : '⏳ Pendente')}</span>
                  </div>
                  <div style={{ marginBottom: '12px' }}>
                    <div style={{ marginBottom: '8px', padding: '8px', backgroundColor: '#f5f5f5', borderRadius: '6px' }}>
                      <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>📍 ENDEREÇO COMPLETO:</div>
                      <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#333' }}>{ponto.rua}, {ponto.numero}</div>
                      <div style={{ fontSize: '12px', color: '#666' }}>{ponto.bairro} - Belford Roxo, RJ</div>
                    </div>
                    <div>📌 Tipo: <strong>{ponto.tipo === 'default' ? 'Geral' : ponto.tipo}</strong></div>
                    <div>📅 Data do registro: {new Date(ponto.data).toLocaleDateString('pt-BR')}</div>
                  </div>
                  <Divider />
                  <div style={{ marginTop: '10px', fontSize: '11px', color: '#999', textAlign: 'center' }}>Clique no balão para ver estatísticas do bairro</div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </Paper>

      <Paper sx={{ mt: 3, p: 2, borderRadius: 2 }}>
        <Typography variant="subtitle2" gutterBottom fontWeight="bold">📊 Legenda dos Marcadores</Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Typography variant="caption" gutterBottom><strong>📌 Tipos de Serviço:</strong></Typography>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mt: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><span style={{ fontSize: '20px' }}>💡</span><Typography variant="caption">Iluminação</Typography></Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><span style={{ fontSize: '20px' }}>🛣️</span><Typography variant="caption">Asfalto</Typography></Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><span style={{ fontSize: '20px' }}>🗑️</span><Typography variant="caption">Coleta de Lixo</Typography></Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><span style={{ fontSize: '20px' }}>💧</span><Typography variant="caption">Saneamento</Typography></Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><span style={{ fontSize: '20px' }}>🌳</span><Typography variant="caption">Poda</Typography></Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="caption" gutterBottom><strong>🎯 Status:</strong></Typography>
            <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap', mt: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ width: 30, height: 30, borderRadius: '50%', border: '3px solid #4CAF50', bgcolor: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>📍</Box>
                <Typography variant="caption">Concluído</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ width: 30, height: 30, borderRadius: '50%', border: '2px solid #0066CC', bgcolor: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>📍</Box>
                <Typography variant="caption">Pendente</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ width: 30, height: 30, borderRadius: '50%', border: '2px solid #f44336', bgcolor: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>📍</Box>
                <Typography variant="caption">Cancelado</Typography>
              </Box>
            </Box>
          </Grid>
        </Grid>
        <Typography variant="caption" color="textSecondary" sx={{ mt: 2, display: 'block' }}>
          💡 <strong>Passe o mouse</strong> sobre qualquer marcador para ver o endereço completo e informações da solicitação.
        </Typography>
      </Paper>

      <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)} PaperProps={{ sx: { width: { xs: '100%', sm: 400 }, p: 2 } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><LocationOnIcon color="warning" /> {selectedBairro?.nome}</Typography>
          <IconButton onClick={() => setDrawerOpen(false)}><CloseIcon /></IconButton>
        </Box>
        <Divider sx={{ mb: 2 }} />
        {selectedBairro && (
          <>
            <Typography variant="h3" fontWeight="bold" color="primary" sx={{ mb: 2 }}>{selectedBairro.total || 0}</Typography>
            <Grid container spacing={2} sx={{ mb: 2 }}>
              <Grid item xs={4}>
                <Paper sx={{ p: 2, textAlign: 'center', bgcolor: '#C8E6C9' }}>
                  <CheckCircleIcon color="success" />
                  <Typography variant="h5">{selectedBairro.concluidos || 0}</Typography>
                  <Typography variant="caption">Concluídos</Typography>
                </Paper>
              </Grid>
              <Grid item xs={4}>
                <Paper sx={{ p: 2, textAlign: 'center', bgcolor: '#FFF3E0' }}>
                  <PendingIcon color="warning" />
                  <Typography variant="h5">{selectedBairro.pendentes || 0}</Typography>
                  <Typography variant="caption">Pendentes</Typography>
                </Paper>
              </Grid>
              <Grid item xs={4}>
                <Paper sx={{ p: 2, textAlign: 'center', bgcolor: '#FFEBEE' }}>
                  <CancelIcon color="error" />
                  <Typography variant="h5">{selectedBairro.cancelados || 0}</Typography>
                  <Typography variant="caption">Cancelados</Typography>
                </Paper>
              </Grid>
            </Grid>
            <Typography variant="subtitle2" gutterBottom>📋 Tipos de Solicitação</Typography>
            {Object.entries(selectedBairro.totaisPorTipo || {}).map(([tipo, dados]) => (
              <Box key={tipo} sx={{ display: 'flex', justifyContent: 'space-between', py: 1, borderBottom: '1px solid #E0E0E0' }}>
                <Typography variant="body2">{tipo}</Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Chip label={`Total: ${dados.total}`} size="small" color="primary" />
                  <Chip label={`Concluídos: ${dados.concluidos}`} size="small" color="success" />
                  {dados.cancelados > 0 && <Chip label={`Cancelados: ${dados.cancelados}`} size="small" color="error" />}
                </Box>
              </Box>
            ))}
            {selectedBairro.pontoAtual && (
              <>
                <Divider sx={{ my: 2 }} />
                <Typography variant="subtitle2" gutterBottom>📍 Detalhes do Ponto Selecionado</Typography>
                <Typography variant="body2">
                  <strong>Endereço:</strong> {selectedBairro.pontoAtual.rua}, {selectedBairro.pontoAtual.numero}<br/>
                  <strong>Tipo:</strong> {selectedBairro.pontoAtual.tipo === 'default' ? 'Geral' : selectedBairro.pontoAtual.tipo}<br/>
                  <strong>Status:</strong> {selectedBairro.pontoAtual.isCancelado ? '✗ Cancelado' : (selectedBairro.pontoAtual.isConcluido ? '✓ Concluído' : '⏳ Pendente')}
                </Typography>
              </>
            )}
          </>
        )}
      </Drawer>
    </Box>
  );
};

export default MapaRegionalGeoJSON;