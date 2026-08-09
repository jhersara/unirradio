//+------------------------------------------------------------------+
//|                                              Xiomer_XAUUSD.mq5   |
//|   EA de scalping ultra-rapido para XAUUSD basado en el Indice    |
//|   de Flujo Direccional (IFD), calculado 100% con datos OHLC.     |
//|   v5.10: TENDENCIA ESTRICTA. Bloquea operaciones a contra-tendencia|
//|   para evitar "cuchillos cayendo" en el oro.                     |
//+------------------------------------------------------------------+
#property copyright "Xiomer"
#property version   "5.10"
#property strict
#property description "Xiomer v5.10 - Scalping XAUUSD con Tendencia Estricta y gestion dinamica"

//================================================================
//                     PARAMETROS DE ENTRADA
//================================================================
input group "=== Indice de Flujo Direccional (IFD) ==="
input int      InpLookback          = 8;      // Velas para la señal (incluye la vela actual en formacion)
input double   InpSignalThreshold   = 0.30;   // Umbral de señal base. Mas bajo = mas entradas
input double   InpRecencyWeight     = 1.0;    // Ponderacion por recencia (1=lineal, 2=prioriza velas recientes)

input group "=== Riesgo y Tamano de Posicion ==="
input bool     InpUseRiskPercent    = true;   // true = lotaje por % de riesgo | false = lotaje fijo
input double   InpRiskPercent       = 10.0;   // % de riesgo POR OPERACION
input double   InpFixedLots         = 0.01;   // Lotaje fijo (usado si InpUseRiskPercent = false)

input group "=== Stop Loss / Take Profit ==="
input bool     InpUseDynamicSLTP    = true;   // true = SL/TP segun rango reciente | false = puntos fijos
input int      InpVolLookback       = 3;      // Velas YA CERRADAS para medir el rango tipico
input bool     InpUseFixedTP        = false;  // false = sin TP fijo: el trailing gestiona la salida
input double   InpSLMultiplier      = 1.0;    // SL = rango reciente x este multiplicador
input double   InpTPMultiplier      = 1.3;    // TP = rango reciente x este multiplicador (si InpUseFixedTP=true)
input int      InpSLPoints          = 600;    // SL fijo en puntos (si InpUseDynamicSLTP = false)
input int      InpTPPoints          = 700;    // TP fijo en puntos (si InpUseFixedTP=true)
input int      InpMaxSLPoints       = 1200;   // Techo absoluto de SL
input int      InpMaxTPPoints       = 1400;   // Techo absoluto de TP
input double   InpMinSLSpreadMultiple = 3.0;  // El SL nunca sera menor a este multiplo del spread ACTUAL

input group "=== Gestion Avanzada de Salida (Dinamica) ==="
input bool     InpUseBreakEven      = true;   // Activar movimiento a Break-Even
input int      InpBreakEvenPoints   = 150;    // Ganancia minima (puntos) para activar Break-Even
input int      InpBreakEvenPlus     = 10;     // Colchon extra sobre el precio de entrada (puntos)

input bool     InpUsePartialClose   = true;   // Activar cierre parcial para asegurar ganancias
input double   InpPartialClosePct   = 0.50;   // Porcentaje de la posicion a cerrar parcialmente (0.50 = 50%)
input double   InpPartialCloseMult  = 0.8;    // Multiplicador del rango reciente para disparar el cierre parcial

input bool     InpUseDynamicTrailing= true;   // Hacer que el trailing se adapte a la volatilidad reciente
input double   InpTrailRangeMult    = 0.5;    // Si es dinamico: Trailing = max(fijo, rango_reciente * este_multiplicador)
input int      InpTrailStartPoints  = 200;    // Ganancia minima (puntos) para activar el trailing
input int      InpTrailStopPoints   = 100;    // Distancia base del trailing (puntos)
input int      InpTrailStepPoints   = 30;     // Movimiento minimo para actualizar el trailing

input group "=== Filtros de Tiempo y Mercado ==="
input int      InpStartHour         = 2;      // Hora de inicio de trading (hora del servidor, 0-23). 2 = 02:00
input int      InpEndHour           = 22;     // Hora de fin de trading (hora del servidor). 22 = 22:00 (Evita rollover)
input int      InpMaxSpreadPoints   = 350;    // Spread maximo permitido (puntos)
input int      InpSlippagePoints    = 150;    // Desviacion maxima permitida (puntos)

input group "=== Multiples Posiciones y Tendencia ==="
input int      InpMaxConcurrent     = 5;      // Maximo de operaciones abiertas al mismo tiempo
input int      InpCooldownSeconds   = 5;      // Segundos minimos entre entradas nuevas
input bool     InpAllowReversal     = true;   // Cerrar TODAS las posiciones ante señal fuerte contraria

// NUEVO PARAMETRO CLAVE:
input bool     InpStrictTrendOnly   = true;   // TRUE = PROHIBIDO operar a contra-tendencia. FALSE = permite contra-tendencia solo con señal extrema (x2.5)

input group "=== Identificacion ==="
input ulong    InpMagicNumber       = 778899;
input string   InpTradeComment      = "Xiomer";

//================================================================
//                     VARIABLES GLOBALES
//================================================================
datetime g_lastTradeTime = 0;
string   g_partialClosedTickets = ","; 

//+------------------------------------------------------------------+
//| Inicializacion                                                    |
//+------------------------------------------------------------------+
int OnInit()
{
   if(InpLookback < 3) return(INIT_PARAMETERS_INCORRECT);
   if(InpSignalThreshold <= 0) return(INIT_PARAMETERS_INCORRECT);
   if(InpVolLookback < 1) return(INIT_PARAMETERS_INCORRECT);
   if(InpMaxConcurrent < 1) return(INIT_PARAMETERS_INCORRECT);

   double maxRisk = InpRiskPercent * InpMaxConcurrent;
   long currentSpread = SymbolInfoInteger(_Symbol, SYMBOL_SPREAD);
   Print("=== Xiomer v5.10 iniciado | ", _Symbol, " | ", EnumToString(_Period),
         " | Tendencia Estricta: ", (InpStrictTrendOnly ? "SI (Solo a favor)" : "NO (Flexible)"),
         " | Max pos: ", InpMaxConcurrent, " | Riesgo/op: ", InpRiskPercent, "% ===");
   return(INIT_SUCCEEDED);
}

//+------------------------------------------------------------------+
//| Desinicializacion                                                  |
//+------------------------------------------------------------------+
void OnDeinit(const int reason)
{
   Comment("");
   Print("=== Xiomer detenido. Razon: ", reason, " ===");
}

//+------------------------------------------------------------------+
//| Verifica si estamos en horario de trading valido                  |
//+------------------------------------------------------------------+
bool IsTradingTime()
{
   if(InpStartHour == InpEndHour) return true; 
   MqlDateTime dt;
   TimeToStruct(TimeCurrent(), dt);
   int currentHour = dt.hour;
   
   if(InpStartHour < InpEndHour)
      return (currentHour >= InpStartHour && currentHour < InpEndHour);
   else 
      return (currentHour >= InpStartHour || currentHour < InpEndHour);
}

//+------------------------------------------------------------------+
//| OnTick - logica principal                                         |
//+------------------------------------------------------------------+
void OnTick()
{
   if(!TerminalInfoInteger(TERMINAL_TRADE_ALLOWED) || !MQLInfoInteger(MQL_TRADE_ALLOWED))
      return;

   // 1) Gestionar todas las posiciones abiertas (SIEMPRE ACTIVO)
   ulong tickets[];
   CollectOpenTickets(tickets);
   for(int i = 0; i < ArraySize(tickets); i++)
   {
      ManageAdvancedExit(tickets[i]);
   }

   // 2) Filtro horario para NUEVAS entradas
   if(!IsTradingTime()) return;

   // 3) Indice de Flujo Direccional (IFD)
   double avgRange = 0.0;
   double dfs = CalculateFlowScore(avgRange);
   if(avgRange <= 0.0) return;

   double spreadPoints = (double)SymbolInfoInteger(_Symbol, SYMBOL_SPREAD);
   bool spreadOk = (spreadPoints <= InpMaxSpreadPoints);

   int totalOpen = CountOpenPositions(0);
   int longOpen  = CountOpenPositions(1);
   int shortOpen = CountOpenPositions(-1);

   // 4) Reversion: señal fuerte contraria cierra TODAS las posiciones
   if(spreadOk && InpAllowReversal && totalOpen > 0)
   {
      if(longOpen > 0 && dfs <= -InpSignalThreshold)
      {
         CloseAllPositions();
         totalOpen = 0; longOpen = 0; shortOpen = 0;
      }
      else if(shortOpen > 0 && dfs >= InpSignalThreshold)
      {
         CloseAllPositions();
         totalOpen = 0; longOpen = 0; shortOpen = 0;
      }
   }

   // 5) FILTRO DE TENDENCIA ESTRICTA
   int trendBias = GetTrendBias(); // 1=Alcista, -1=Bajista, 0=Neutral
   
   bool buySignal = (dfs >= InpSignalThreshold);
   bool sellSignal = (dfs <= -InpSignalThreshold);

   if(InpStrictTrendOnly)
   {
      // MODO ESTRICTO: Bloquea totalmente las operaciones a contra-tendencia
      if(trendBias == 1) sellSignal = false; // Tendencia alcista: PROHIBIDO vender
      if(trendBias == -1) buySignal = false; // Tendencia bajista: PROHIBIDO comprar
   }
   else
   {
      // MODO FLEXIBLE (Solo si cambias el parametro a false): 
      // Permite contra-tendencia SOLO si la señal es 2.5 veces mas fuerte de lo normal
      if(trendBias == 1 && dfs <= -InpSignalThreshold) 
         sellSignal = (dfs <= -InpSignalThreshold * 2.5);
         
      if(trendBias == -1 && dfs >= InpSignalThreshold) 
         buySignal = (dfs >= InpSignalThreshold * 2.5);
   }

   // 6) Nueva entrada o apilar
   if(spreadOk && totalOpen < InpMaxConcurrent && (TimeCurrent() - g_lastTradeTime >= InpCooldownSeconds))
   {
      if(buySignal && shortOpen == 0)
         OpenPosition(1);
      else if(sellSignal && longOpen == 0)
         OpenPosition(-1);
   }

   // 7) Panel de diagnostico en vivo
   string trendText = (trendBias == 1) ? "ALCISTA (Solo Compras)" : ((trendBias == -1) ? "BAJISTA (Solo Ventas)" : "NEUTRAL (Ambas)");
   if(!InpStrictTrendOnly) trendText += " [Modo Flexible]";

   double maxAggregateRisk = InpRiskPercent * InpMaxConcurrent;
   Comment(
      "=== Xiomer v5.10 XAUUSD ===\n",
      "IFD actual: ", DoubleToString(dfs, 4), "   (umbral: +/-", DoubleToString(InpSignalThreshold, 2), ")\n",
      "Tendencia Micro: ", trendText, "\n",
      "Spread: ", DoubleToString(spreadPoints, 0), " pts (max: ", InpMaxSpreadPoints, ")", (spreadOk ? "" : "  <-- BLOQUEADO"), "\n",
      "Posiciones: ", totalOpen, "/", InpMaxConcurrent, "  (compras: ", longOpen, " | ventas: ", shortOpen, ")\n",
      "Riesgo/op: ", DoubleToString(InpRiskPercent,1), "%   |   Max agregado: ", DoubleToString(maxAggregateRisk,1), "%"
   );
}

//+------------------------------------------------------------------+
//| INDICE DE FLUJO DIRECCIONAL (IFD)                                 |
//+------------------------------------------------------------------+
double CalculateFlowScore(double &avgRangeOut)
{
   avgRangeOut = 0.0;
   MqlRates rates[];
   ArraySetAsSeries(rates, true);
   int copied = CopyRates(_Symbol, _Period, 0, InpLookback, rates);
   if(copied < InpLookback) return 0.0;

   double point = _Point;
   if(point <= 0) point = 0.00001;

   double sumRange = 0.0;
   for(int i = 0; i < InpLookback; i++)
      sumRange += (rates[i].high - rates[i].low);

   double avgRange = sumRange / InpLookback;
   if(avgRange < point) avgRange = point;
   avgRangeOut = avgRange;

   double sumWeighted = 0.0;
   double sumWeights  = 0.0;

   for(int i = 0; i < InpLookback; i++)
   {
      double body = rates[i].close - rates[i].open;
      double clv  = (rates[i].close - rates[i].low) - (rates[i].high - rates[i].close);
      double weightBase = (double)(InpLookback - i) / (double)InpLookback;
      double weight = MathPow(weightBase, InpRecencyWeight);

      sumWeighted += (body + clv) * weight;
      sumWeights  += weight;
   }

   if(sumWeights <= 0.0) return 0.0;
   return sumWeighted / (2.0 * avgRange * sumWeights);
}

//+------------------------------------------------------------------+
//| MICRO-TENDENCIA (Trend Bias)                                      |
//| Evalua las ultimas 10 velas cerradas para determinar sesgo        |
//+------------------------------------------------------------------+
int GetTrendBias()
{
   MqlRates rates[];
   ArraySetAsSeries(rates, true);
   int copied = CopyRates(_Symbol, _Period, 1, 10, rates);
   if(copied < 10) return 0;

   double sumBody = 0.0;
   for(int i = 0; i < 10; i++)
      sumBody += (rates[i].close - rates[i].open);

   // Umbral minimo para considerar que hay una tendencia clara (ej. 80 puntos en oro)
   double threshold = _Point * 80; 
   
   if(sumBody > threshold) return 1;   // Tendencia Alcista clara
   if(sumBody < -threshold) return -1; // Tendencia Bajista clara
   return 0; // Mercado lateral / sin direccion clara
}

//+------------------------------------------------------------------+
//| Rango promedio de las ultimas N velas YA CERRADAS                 |
//+------------------------------------------------------------------+
double CalculateRecentRange(int lookback)
{
   MqlRates rates[];
   ArraySetAsSeries(rates, true);
   int copied = CopyRates(_Symbol, _Period, 1, lookback, rates);
   if(copied < lookback) return 0.0;

   double sum = 0.0;
   for(int i = 0; i < lookback; i++)
      sum += (rates[i].high - rates[i].low);

   double avg = sum / lookback;
   if(avg < _Point) avg = _Point;
   return avg;
}

//+------------------------------------------------------------------+
//| Determina el modo de llenado soportado                            |
//+------------------------------------------------------------------+
ENUM_ORDER_TYPE_FILLING GetFillingMode()
{
   int filling = (int)SymbolInfoInteger(_Symbol, SYMBOL_FILLING_MODE);
   if((filling & SYMBOL_FILLING_FOK) == SYMBOL_FILLING_FOK) return ORDER_FILLING_FOK;
   if((filling & SYMBOL_FILLING_IOC) == SYMBOL_FILLING_IOC) return ORDER_FILLING_IOC;
   return ORDER_FILLING_RETURN;
}

//+------------------------------------------------------------------+
//| Normaliza el lotaje                                               |
//+------------------------------------------------------------------+
double NormalizeLots(double lots)
{
   double minLot = SymbolInfoDouble(_Symbol, SYMBOL_VOLUME_MIN);
   double maxLot = SymbolInfoDouble(_Symbol, SYMBOL_VOLUME_MAX);
   double step   = SymbolInfoDouble(_Symbol, SYMBOL_VOLUME_STEP);
   if(step <= 0) step = 0.01;

   lots = MathFloor(lots/step + 0.0000001) * step;
   if(lots < minLot) lots = minLot;
   if(lots > maxLot) lots = maxLot;

   int lotDigits = 2;
   if(step >= 1.0) lotDigits = 0;
   else if(step >= 0.1) lotDigits = 1;
   else if(step >= 0.01) lotDigits = 2;
   else lotDigits = 3;

   return NormalizeDouble(lots, lotDigits);
}

//+------------------------------------------------------------------+
//| Calcula el lotaje segun gestion de riesgo                         |
//+------------------------------------------------------------------+
double CalculateLotSize(double slDistancePrice)
{
   if(!InpUseRiskPercent) return NormalizeLots(InpFixedLots);

   double tickValue = SymbolInfoDouble(_Symbol, SYMBOL_TRADE_TICK_VALUE);
   double tickSize  = SymbolInfoDouble(_Symbol, SYMBOL_TRADE_TICK_SIZE);
   if(tickSize <= 0) tickSize = _Point;
   if(tickValue <= 0 || tickSize <= 0 || slDistancePrice <= 0) return NormalizeLots(InpFixedLots);

   double riskMoney  = AccountInfoDouble(ACCOUNT_BALANCE) * InpRiskPercent / 100.0;
   double lossPerLot = (slDistancePrice / tickSize) * tickValue;
   if(lossPerLot <= 0) return NormalizeLots(InpFixedLots);

   double idealLots = riskMoney / lossPerLot;
   double minLot = SymbolInfoDouble(_Symbol, SYMBOL_VOLUME_MIN);

   if(idealLots < minLot)
   {
      double actualRiskPct = (minLot * lossPerLot / AccountInfoDouble(ACCOUNT_BALANCE)) * 100.0;
      Print("AVISO: Lotaje minimo (", minLot, ") arriesga ", actualRiskPct, "% vs ", InpRiskPercent, "% objetivo.");
   }
   return NormalizeLots(idealLots);
}

//+------------------------------------------------------------------+
//| Cuenta posiciones abiertas                                        |
//+------------------------------------------------------------------+
int CountOpenPositions(int directionFilter)
{
   int count = 0;
   for(int i = PositionsTotal()-1; i >= 0; i--)
   {
      ulong tk = PositionGetTicket(i);
      if(tk == 0) continue;
      if(PositionGetString(POSITION_SYMBOL) != _Symbol) continue;
      if((ulong)PositionGetInteger(POSITION_MAGIC) != InpMagicNumber) continue;

      long type = PositionGetInteger(POSITION_TYPE);
      if(directionFilter == 0) count++;
      else if(directionFilter == 1 && type == POSITION_TYPE_BUY) count++;
      else if(directionFilter == -1 && type == POSITION_TYPE_SELL) count++;
   }
   return count;
}

//+------------------------------------------------------------------+
//| Recolecta tickets de posiciones abiertas                          |
//+------------------------------------------------------------------+
void CollectOpenTickets(ulong &tickets[])
{
   ArrayResize(tickets, 0);
   for(int i = PositionsTotal()-1; i >= 0; i--)
   {
      ulong tk = PositionGetTicket(i);
      if(tk == 0) continue;
      if(PositionGetString(POSITION_SYMBOL) != _Symbol) continue;
      if((ulong)PositionGetInteger(POSITION_MAGIC) != InpMagicNumber) continue;

      int n = ArraySize(tickets);
      ArrayResize(tickets, n+1);
      tickets[n] = tk;
   }
}

//+------------------------------------------------------------------+
//| Modifica SL/TP de una posicion                                    |
//+------------------------------------------------------------------+
bool ModifySLTP(ulong ticket, double sl, double tp)
{
   MqlTradeRequest request;
   MqlTradeResult  result;
   ZeroMemory(request);
   ZeroMemory(result);

   request.action   = TRADE_ACTION_SLTP;
   request.position = ticket;
   request.symbol   = _Symbol;
   request.sl       = NormalizeDouble(sl, _Digits);
   request.tp       = NormalizeDouble(tp, _Digits);

   bool sent = OrderSend(request, result);
   return (sent && result.retcode == TRADE_RETCODE_DONE);
}

//+------------------------------------------------------------------+
//| Cierra una posicion por ticket                                    |
//+------------------------------------------------------------------+
bool ClosePositionByTicket(ulong ticket)
{
   if(!PositionSelectByTicket(ticket)) return false;
   double volume = PositionGetDouble(POSITION_VOLUME);
   long   type   = PositionGetInteger(POSITION_TYPE);

   MqlTradeRequest request;
   MqlTradeResult  result;
   ZeroMemory(request);
   ZeroMemory(result);

   request.action       = TRADE_ACTION_DEAL;
   request.symbol       = _Symbol;
   request.volume       = volume;
   request.position     = ticket;
   request.deviation    = InpSlippagePoints;
   request.magic        = InpMagicNumber;
   request.type_filling = GetFillingMode();
   request.type         = (type == POSITION_TYPE_BUY) ? ORDER_TYPE_SELL : ORDER_TYPE_BUY;
   request.price        = (type == POSITION_TYPE_BUY) ? SymbolInfoDouble(_Symbol, SYMBOL_BID) : SymbolInfoDouble(_Symbol, SYMBOL_ASK);

   bool sent = OrderSend(request, result);
   if(!sent || result.retcode != TRADE_RETCODE_DONE)
   {
      Print("ERROR al cerrar #", ticket, " - retcode: ", result.retcode);
      return false;
   }
   return true;
}

//+------------------------------------------------------------------+
//| Cierra TODAS las posiciones                                       |
//+------------------------------------------------------------------+
void CloseAllPositions()
{
   ulong tickets[];
   CollectOpenTickets(tickets);
   for(int i = 0; i < ArraySize(tickets); i++)
      ClosePositionByTicket(tickets[i]);
}

//+------------------------------------------------------------------+
//| Abre una nueva posicion                                           |
//+------------------------------------------------------------------+
bool OpenPosition(int direction)
{
   double ask   = SymbolInfoDouble(_Symbol, SYMBOL_ASK);
   double bid   = SymbolInfoDouble(_Symbol, SYMBOL_BID);
   double price = (direction > 0) ? ask : bid;

   double slDistance, tpDistance;
   if(InpUseDynamicSLTP)
   {
      double recentRange = CalculateRecentRange(InpVolLookback);
      if(recentRange <= 0) recentRange = _Point * 100;
      slDistance = recentRange * InpSLMultiplier;
      tpDistance = recentRange * InpTPMultiplier;
   }
   else
   {
      slDistance = InpSLPoints * _Point;
      tpDistance = InpTPPoints * _Point;
   }

   double maxSL = InpMaxSLPoints * _Point;
   double maxTP = InpMaxTPPoints * _Point;
   if(slDistance > maxSL) slDistance = maxSL;
   if(tpDistance > maxTP) tpDistance = maxTP;

   double currentSpreadPrice = (double)SymbolInfoInteger(_Symbol, SYMBOL_SPREAD) * _Point;
   double minSpreadDistance  = currentSpreadPrice * InpMinSLSpreadMultiple;
   if(slDistance < minSpreadDistance) slDistance = minSpreadDistance;
   if(InpUseFixedTP && tpDistance < minSpreadDistance) tpDistance = minSpreadDistance;

   long   stopLevel        = SymbolInfoInteger(_Symbol, SYMBOL_TRADE_STOPS_LEVEL);
   double minBrokerDistance = (stopLevel + 5) * _Point;
   if(slDistance < minBrokerDistance) slDistance = minBrokerDistance;
   if(tpDistance < minBrokerDistance) tpDistance = minBrokerDistance;

   double sl = (direction > 0) ? price - slDistance : price + slDistance;
   double tp = 0.0;
   if(InpUseFixedTP) tp = (direction > 0) ? price + tpDistance : price - tpDistance;

   double lots = CalculateLotSize(slDistance);
   if(lots <= 0) return false;

   MqlTradeRequest request;
   MqlTradeResult  result;
   ZeroMemory(request);
   ZeroMemory(result);

   request.action       = TRADE_ACTION_DEAL;
   request.symbol       = _Symbol;
   request.volume       = lots;
   request.type         = (direction > 0) ? ORDER_TYPE_BUY : ORDER_TYPE_SELL;
   request.price        = price;
   request.sl           = NormalizeDouble(sl, _Digits);
   request.tp           = InpUseFixedTP ? NormalizeDouble(tp, _Digits) : 0.0;
   request.deviation    = InpSlippagePoints;
   request.magic        = InpMagicNumber;
   request.comment      = InpTradeComment;
   request.type_filling = GetFillingMode();

   bool sent = OrderSend(request, result);
   if(!sent || result.retcode != TRADE_RETCODE_DONE)
   {
      Print("ERROR al abrir - retcode: ", result.retcode, " - ", result.comment);
      return false;
   }

   g_lastTradeTime = TimeCurrent();
   Print((direction>0?"COMPRA":"VENTA"), " abierta | Lotes: ", lots, " | SL: ", DoubleToString(sl, _Digits));
   return true;
}

//+------------------------------------------------------------------+
//| GESTION AVANZADA DE SALIDA                                        |
//+------------------------------------------------------------------+
void ManageAdvancedExit(ulong ticket)
{
   if(!PositionSelectByTicket(ticket)) return;
   if(PositionGetString(POSITION_SYMBOL) != _Symbol) return;

   long   type       = PositionGetInteger(POSITION_TYPE);
   double openPrice  = PositionGetDouble(POSITION_PRICE_OPEN);
   double currentSL  = PositionGetDouble(POSITION_SL);
   double currentTP  = PositionGetDouble(POSITION_TP);
   double bid        = SymbolInfoDouble(_Symbol, SYMBOL_BID);
   double ask        = SymbolInfoDouble(_Symbol, SYMBOL_ASK);
   double profitPts  = (type == POSITION_TYPE_BUY) ? (bid - openPrice)/_Point : (openPrice - ask)/_Point;

   // 1. BREAK-EVEN AUTOMATICO
   if(InpUseBreakEven && profitPts >= InpBreakEvenPoints)
   {
      double bePrice = (type == POSITION_TYPE_BUY) ? openPrice + InpBreakEvenPlus*_Point : openPrice - InpBreakEvenPlus*_Point;
      bool shouldMove = false;
      
      if(type == POSITION_TYPE_BUY && (currentSL == 0 || currentSL < bePrice)) shouldMove = true;
      if(type == POSITION_TYPE_SELL && (currentSL == 0 || currentSL > bePrice)) shouldMove = true;

      if(shouldMove)
      {
         if(ModifySLTP(ticket, bePrice, currentTP))
            Print("Break-Even activado en #", ticket);
      }
   }

   // 2. CIERRE PARCIAL DINAMICO
   if(InpUsePartialClose)
   {
      if(StringFind(g_partialClosedTickets, "," + (string)ticket + ",") == -1)
      {
         double recentRange = CalculateRecentRange(InpVolLookback);
         double targetPts = (recentRange / _Point) * InpPartialCloseMult;
         
         if(profitPts >= targetPts && targetPts > 0)
         {
            double currentVol = PositionGetDouble(POSITION_VOLUME);
            double closeVol = NormalizeDouble(currentVol * InpPartialClosePct, 2);
            double minLot = SymbolInfoDouble(_Symbol, SYMBOL_VOLUME_MIN);
            
            if(closeVol >= minLot && (currentVol - closeVol) >= minLot)
            {
               MqlTradeRequest req;
               MqlTradeResult  res;
               ZeroMemory(req); ZeroMemory(res);
               
               req.action       = TRADE_ACTION_DEAL;
               req.symbol       = _Symbol;
               req.volume       = closeVol;
               req.type         = (type == POSITION_TYPE_BUY) ? ORDER_TYPE_SELL : ORDER_TYPE_BUY;
               req.price        = (type == POSITION_TYPE_BUY) ? bid : ask;
               req.position     = ticket;
               req.deviation    = InpSlippagePoints;
               req.magic        = InpMagicNumber;
               req.comment      = InpTradeComment + " [PC]";
               req.type_filling = GetFillingMode();
               
               if(OrderSend(req, res) && res.retcode == TRADE_RETCODE_DONE)
               {
                  g_partialClosedTickets += (string)ticket + ",";
                  Print("Cierre parcial exitoso en #", ticket, " Vol: ", closeVol);
               }
            }
         }
      }
   }

   // 3. TRAILING STOP (DINAMICO O FIJO)
   double trailDistPts = InpTrailStopPoints;
   if(InpUseDynamicTrailing)
   {
      double recentRange = CalculateRecentRange(InpVolLookback);
      double dynamicTrail = (recentRange / _Point) * InpTrailRangeMult;
      trailDistPts = MathMax((double)InpTrailStopPoints, dynamicTrail);
   }

   if(profitPts > InpTrailStartPoints)
   {
      double newSL = 0;
      if(type == POSITION_TYPE_BUY)
      {
         newSL = NormalizeDouble(bid - trailDistPts*_Point, _Digits);
         if(currentSL == 0 || newSL > currentSL + InpTrailStepPoints*_Point)
            ModifySLTP(ticket, newSL, currentTP);
      }
      else if(type == POSITION_TYPE_SELL)
      {
         newSL = NormalizeDouble(ask + trailDistPts*_Point, _Digits);
         if(currentSL == 0 || newSL < currentSL - InpTrailStepPoints*_Point)
            ModifySLTP(ticket, newSL, currentTP);
      }
   }
}
//+------------------------------------------------------------------+