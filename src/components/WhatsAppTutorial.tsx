import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Shield,
  AlertTriangle,
  CheckCircle,
  Clock,
  MessageSquare,
  Settings,
  QrCode,
  Plus,
  Trash2,
  Loader2,
} from "lucide-react";
import { useState, useEffect } from "react";
import { fetchApi } from "@/lib/fetchApi";
import Image from "next/image";
import { formatWhatsAppNumber } from "@/lib/utils";
import { Integration, IntegrationType } from "@/types/integrations";

interface WhatsAppTutorialProps {
  onBack: () => void;
}

export function WhatsAppTutorial({ onBack }: WhatsAppTutorialProps) {
  const [instanceName, setInstanceName] = useState("");
  const [number, setNumber] = useState("");
  const [isCreatingInstance, setIsCreatingInstance] = useState(false);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(0);
  const [instances, setInstances] = useState<Integration[]>([]);
  const [isLoadingInstances, setIsLoadingInstances] = useState(true);
  const [deletingInstance, setDeletingInstance] = useState<string | null>(null);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (countdown > 0) {
      interval = setInterval(() => {
        setCountdown((count) => {
          if (count <= 1) {
            setQrCode(null);
            return 0;
          }
          return count - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [countdown]);

  useEffect(() => {
    fetchInstances();
  }, []);

  const fetchInstances = async () => {
    try {
      setIsLoadingInstances(true);
      const response = await fetchApi("/api/integrations", {
        method: "GET",
      });

      if (response.ok) {
        const data = await response.json();
        // Filtra apenas instâncias do tipo WHATSAPP_API
        const whatsappInstances = data.filter(
          (instance: Integration) =>
            instance.type === IntegrationType.WHATSAPP_API
        );
        setInstances(whatsappInstances);
      } else {
        console.error("Erro ao buscar instâncias");
      }
    } catch (error) {
      console.error("Erro ao buscar instâncias:", error);
    } finally {
      setIsLoadingInstances(false);
    }
  };

  const handleDeleteInstance = async (instanceName: string) => {
    if (
      !confirm(`Tem certeza que deseja excluir a instância "${instanceName}"?`)
    ) {
      return;
    }

    try {
      setDeletingInstance(instanceName);
      const response = await fetchApi(
        `/api/integrations/whatsapp-api/${instanceName}`,
        {
          method: "DELETE",
        }
      );

      if (response.ok) {
        // Remove a instância da lista local
        setInstances((prev) =>
          prev.filter(
            (instance: Integration) =>
              instance.config.instance.instanceName !== instanceName
          )
        );
        alert("Instância excluída com sucesso!");
      } else {
        const error = await response.json();
        alert(
          `Erro ao excluir instância: ${error.message || "Erro desconhecido"}`
        );
      }
    } catch (error) {
      alert("Erro ao conectar com o servidor");
      console.error("Erro:", error);
    } finally {
      setDeletingInstance(null);
    }
  };

  const handleCreateInstance = async () => {
    if (!instanceName.trim() || !number.trim()) {
      alert("Por favor, preencha todos os campos");
      return;
    }

    // Remove toda formatação e mantém apenas números
    const cleanNumber = number.replace(/\D/g, "");

    // Valida se tem pelo menos 11 dígitos (DDD + número)
    if (cleanNumber.length < 11) {
      alert("Por favor, digite um número completo com DDD");
      return;
    }

    setIsCreatingInstance(true);
    try {
      const response = await fetchApi("/api/integrations/whatsapp-api", {
        method: "POST",
        body: JSON.stringify({
          instanceName: instanceName.trim(),
          number: cleanNumber,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setQrCode(data.qrcode.base64);
        setCountdown(120); // 2 minutos
        setInstanceName("");
        setNumber("");
        // Atualiza a lista de instâncias após criar uma nova
        fetchInstances();
      } else {
        const error = await response.json();
        alert(
          `Erro ao criar instância: ${error.message || "Erro desconhecido"}`
        );
      }
    } catch (error) {
      alert("Erro ao conectar com o servidor");
      console.error("Erro:", error);
    } finally {
      setIsCreatingInstance(false);
    }
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      {/* Header */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Integração WhatsApp (API Não Oficial)
            </h1>
            <p className="text-gray-600 mt-2">
              Conecte seu WhatsApp pessoal ou comercial através de nossa API não
              oficial
            </p>
          </div>
          <Button variant="outline" onClick={onBack}>
            Voltar
          </Button>
        </div>

        <div className="flex items-center gap-4 mb-4">
          <Badge variant="secondary" className="bg-orange-100 text-orange-800">
            <AlertTriangle className="w-4 h-4 mr-1" />
            API Não Oficial
          </Badge>
          <Badge variant="outline">
            <Clock className="w-4 h-4 mr-1" />
            2-3 min
          </Badge>
          <Badge variant="outline">
            <Shield className="w-4 h-4 mr-1" />
            Nível: Iniciante
          </Badge>
        </div>
      </Card>

      {/* Aviso Importante */}
      <Card className="p-6">
        <h2 className="text-2xl font-semibold mb-4 flex items-center">
          <AlertTriangle className="w-6 h-6 mr-2 text-orange-600" />
          Política de Uso - API Não Oficial
        </h2>

        <Alert className="mb-6 border-orange-200 bg-orange-50">
          <AlertTriangle className="h-4 w-4 text-orange-600" />
          <AlertDescription className="text-orange-800">
            <strong>Importante:</strong> Esta é uma integração não oficial do
            WhatsApp. Não é endossada, aprovada ou certificada pelo WhatsApp ou
            Meta.
          </AlertDescription>
        </Alert>

        <div className="space-y-6">
          <div>
            <h3 className="font-semibold text-lg mb-3">
              O que você precisa saber:
            </h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                <div>
                  <strong>Segurança:</strong> Usamos protocolos seguros de
                  comunicação. Suas mensagens são criptografadas durante a
                  transmissão.
                </div>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                <div>
                  <strong>Privacidade:</strong> Não armazenamos suas credenciais
                  do WhatsApp. A conexão é feita através de QR Code temporário.
                </div>
              </li>
              <li className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-orange-600 mt-0.5 flex-shrink-0" />
                <div>
                  <strong>Limitações:</strong> Por ser não oficial, podem
                  ocorrer interrupções caso o WhatsApp mude suas políticas.
                </div>
              </li>
              <li className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-orange-600 mt-0.5 flex-shrink-0" />
                <div>
                  <strong>Responsabilidade:</strong> Use por sua conta e risco.
                  Recomendamos não usar em contas críticas de negócio.
                </div>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-lg mb-3">
              Requisitos para conexão:
            </h3>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                Número de WhatsApp ativo (pessoal ou comercial)
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                Acesso ao celular para ler o QR Code
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                Conexão estável com a internet
              </li>
            </ul>
          </div>

          <Alert className="border-green-200 bg-green-50">
            <Shield className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              <strong>Segurança Garantida:</strong> Mesmo sendo não oficial,
              nossa integração utiliza criptografia de ponta a ponta e não
              intercepta o conteúdo das suas mensagens. Agimos apenas como ponte
              entre o WhatsApp e nossa plataforma.
            </AlertDescription>
          </Alert>
        </div>
      </Card>

      {/* Instâncias Existentes */}
      <Card className="p-6">
        <h2 className="text-2xl font-semibold mb-4 flex items-center">
          <MessageSquare className="w-6 h-6 mr-2 text-blue-600" />
          Instâncias WhatsApp
        </h2>

        {isLoadingInstances ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin mr-2" />
            <span>Carregando instâncias...</span>
          </div>
        ) : instances.length > 0 ? (
          <div className="space-y-4">
            {instances.map((instance) => (
              <div
                key={instance.config.instance.instanceId}
                className="flex items-center justify-between p-4 border rounded-lg bg-gray-50"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="font-semibold text-lg">
                      {instance.config.instance.instanceName}
                    </h3>
                    <Badge
                      variant={instance.active ? "default" : "secondary"}
                      className={
                        instance.active
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-800"
                      }
                    >
                      {instance.active ? "Ativa" : "Inativa"}
                    </Badge>
                  </div>
                  {/* <p className="text-sm text-gray-600 mt-1">
                    Número: {formatWhatsAppNumber(instance.config.instance.accessTokenWaBusiness || "")}
                  </p> */}
                  {/* {instance.config.instance.status && (
                    <p className="text-xs text-gray-500 mt-1">
                      Status: {instance.config.instance.status}
                    </p>
                  )} */}
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDeleteInstance(instance.config.instance.instanceName)}
                  disabled={deletingInstance === instance.config.instance.instanceName}
                  className="ml-4"
                >
                  {deletingInstance === instance.config.instance.instanceName ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">
              Nenhuma instância WhatsApp encontrada
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Crie sua primeira instância abaixo
            </p>
          </div>
        )}
      </Card>

      {/* Como Funciona */}
      <Card className="p-6">
        <h2 className="text-2xl font-semibold mb-6 flex items-center">
          <Settings className="w-6 h-6 mr-2 text-blue-600" />
          Como Funciona a Integração
        </h2>

        <div className="space-y-6">
          {/* Passo 1 */}
          <div className="border-l-4 border-blue-500 pl-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold">
                1
              </div>
              <h3 className="text-xl font-semibold">Criação da Instância</h3>
            </div>
            <div className="space-y-3 text-gray-700">
              <p>
                Preencha os dados da instância (nome e número do WhatsApp) e
                clique em criar. Isso gerará um QR Code único para conexão.
              </p>
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm">
                  <strong>Seguro:</strong> Cada instância é isolada e possui sua
                  própria sessão segura. O QR Code expira em 2 minutos por
                  segurança.
                </p>
              </div>
            </div>
          </div>

          {/* Passo 2 */}
          <div className="border-l-4 border-green-500 pl-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 bg-green-500 text-white rounded-full flex items-center justify-center font-bold">
                2
              </div>
              <h3 className="text-xl font-semibold">Leitura do QR Code</h3>
            </div>
            <div className="space-y-3 text-gray-700">
              <p>Abra o WhatsApp no seu celular e leia o QR Code:</p>
              <ul className="list-disc list-inside ml-4 space-y-1">
                <li>Abra o WhatsApp no celular</li>
                <li>Vá em Configurações → Aparelhos conectados</li>
                <li>Toque em &quot;Conectar um aparelho&quot;</li>
                <li>Escaneie o QR Code exibido na tela</li>
              </ul>
            </div>
          </div>

          {/* Passo 3 */}
          <div className="border-l-4 border-purple-500 pl-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 bg-purple-500 text-white rounded-full flex items-center justify-center font-bold">
                3
              </div>
              <h3 className="text-xl font-semibold">Conexão Estabelecida</h3>
            </div>
            <div className="space-y-3 text-gray-700">
              <p>
                Após a leitura do QR Code, a conexão é estabelecida
                automaticamente:
              </p>
              <ul className="list-disc list-inside ml-4 space-y-1">
                <li>Sincronização dos contatos e conversas</li>
                <li>Configuração dos webhooks</li>
                <li>Ativação da instância</li>
                <li>Testes de conectividade</li>
              </ul>

              <Alert className="border-green-200 bg-green-50">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-800">
                  <strong>Rápido:</strong> Todo o processo é automático após a
                  leitura do QR Code. Em poucos segundos sua instância estará
                  pronta para uso.
                </AlertDescription>
              </Alert>
            </div>
          </div>
        </div>
      </Card>

      {/* QR Code Display */}
      {qrCode && (
        <Card className="p-6 text-center">
          <h2 className="text-2xl font-semibold mb-4 flex items-center justify-center">
            <QrCode className="w-6 h-6 mr-2 text-blue-600" />
            Escaneie o QR Code
          </h2>

          <div className="bg-white flex justify-center items-center p-8 rounded-lg border-2 border-gray-200">
            <Image
              src={qrCode}
              alt="QR Code WhatsApp"
              width={256}
              height={256}
              className="w-64 h-64"
            />
          </div>

          <div className="mt-4">
            <div className="text-lg font-semibold text-red-600">
              Tempo restante: {formatTime(countdown)}
            </div>
            <p className="text-sm text-gray-600 mt-2">
              O QR Code expira em 2 minutos por segurança
            </p>
          </div>

          <Alert className="mt-4 border-blue-200 bg-blue-50">
            <MessageSquare className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-blue-800">
              Abra o WhatsApp no seu celular → Configurações → Aparelhos
              conectados → Conectar um aparelho → Escaneie este QR Code
            </AlertDescription>
          </Alert>
        </Card>
      )}

      {/* Criar Instância */}
      <Card className="p-6 gap-2">
        <h3 className="text-xl font-semibold text-center">
          Criar Nova Instância
        </h3>
        <p className="text-gray-600 text-center mb-6">
          Preencha os dados abaixo para criar uma nova instância WhatsApp
        </p>

        <div className="space-y-4">
          <div>
            <Label htmlFor="instanceName">Nome da Instância</Label>
            <Input
              id="instanceName"
              type="text"
              placeholder="Ex: Atendimento Principal"
              value={instanceName}
              onChange={(e) => setInstanceName(e.target.value)}
              disabled={isCreatingInstance}
            />
          </div>

          <div>
            <Label htmlFor="number">Número do WhatsApp</Label>
            <Input
              id="number"
              type="text"
              placeholder="+55 (11) 99999-9999"
              value={formatWhatsAppNumber(number)}
              onChange={(e) => setNumber(e.target.value)}
              disabled={isCreatingInstance}
            />
          </div>

          <Button
            onClick={handleCreateInstance}
            size="lg"
            className="w-full"
            disabled={
              isCreatingInstance || !instanceName.trim() || !number.trim()
            }
          >
            {isCreatingInstance ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Criando Instância...
              </>
            ) : (
              <>
                <Plus className="w-4 h-4 mr-2" />
                Criar Instância
              </>
            )}
          </Button>
        </div>

        <Alert className="mt-6 border-orange-200 bg-orange-50">
          <AlertTriangle className="h-4 w-4 text-orange-600" />
          <AlertDescription className="text-orange-800">
            <strong>Lembre-se:</strong> Esta é uma integração não oficial.
          </AlertDescription>
        </Alert>
      </Card>
    </div>
  );
}
