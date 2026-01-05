"use client";

import { useSession, authClient } from "@/lib/auth-client";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { User, Mail, Camera, Loader2, CheckCircle2, AlertCircle, Lock, KeyRound, ShieldCheck, ShieldAlert, Copy, RefreshCw } from "lucide-react";
import React, { useState, useEffect, useRef } from "react";
import { uploadProfilePicture } from "./actions";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import { QRCodeSVG } from "qrcode.react";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

export default function ProfilePage() {
  const { data: session, isPending } = useSession();
  const [name, setName] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [passwordStatus, setPasswordStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [twoFactorStatus, setTwoFactorStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [isEnabling2FA, setIsEnabling2FA] = useState(false);
  const [isVerifying2FA, setIsVerifying2FA] = useState(false);
  const [isDisabling2FA, setIsDisabling2FA] = useState(false);
  const [twoFactorData, setTwoFactorData] = useState<{ qrCode: string, secret: string } | null>(null);
  const [otpCode, setOtpCode] = useState("");
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [showBackupCodes, setShowBackupCodes] = useState(false);
  
  // Estados para modais de senha
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [confirmPasswordValue, setConfirmPasswordValue] = useState("");
  const [passwordModalAction, setPasswordModalAction] = useState<'enable' | 'disable' | 'backup' | null>(null);
  const [isQRCodeModalOpen, setIsQRCodeModalOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const user = session?.user;
  const initials = user?.name
    ?.split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase()
    .substring(0, 2) || "U";

  useEffect(() => {
    if (user?.name) {
      setName(user.name);
    }
  }, [user]);

  const handleUpdateProfile = async () => {
    if (!name || name === user?.name) return;

    setIsUpdating(true);
    setStatus(null);

    try {
      await authClient.updateUser({
        name: name,
      });
      setStatus({ type: 'success', message: 'Perfil atualizado com sucesso!' });
    } catch (error) {
      console.error("Erro ao atualizar perfil:", error);
      setStatus({ type: 'error', message: 'Ocorreu um erro ao atualizar o perfil.' });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordStatus({ type: 'error', message: 'Por favor, preencha todos os campos de senha.' });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordStatus({ type: 'error', message: 'A nova senha e a confirmação não coincidem.' });
      return;
    }

    if (newPassword.length < 8) {
      setPasswordStatus({ type: 'error', message: 'A nova senha deve ter pelo menos 8 caracteres.' });
      return;
    }

    setIsChangingPassword(true);
    setPasswordStatus(null);

    try {
      const { error } = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      });

      if (error) {
        setPasswordStatus({ type: 'error', message: error.message || 'Erro ao alterar a senha.' });
      } else {
        setPasswordStatus({ type: 'success', message: 'Senha alterada com sucesso!' });
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    } catch (error) {
      console.error("Erro ao alterar senha:", error);
      setPasswordStatus({ type: 'error', message: 'Ocorreu um erro ao alterar a senha.' });
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleEnable2FA = async (password: string) => {
    setIsEnabling2FA(true);
    setTwoFactorStatus(null);
    try {
      const { data, error } = await authClient.twoFactor.enable({
        issuer: "Base App",
        password,
      });

      if (error) {
        setTwoFactorStatus({ type: 'error', message: error.message || 'Erro ao iniciar 2FA.' });
      } else if (data) {
        setTwoFactorData({
          qrCode: data.totpURI,
          secret: (data as any).secret || "",
        });
        setIsQRCodeModalOpen(true);
        setIsPasswordModalOpen(false);
      }
    } catch (error) {
      console.error("Erro ao habilitar 2FA:", error);
      setTwoFactorStatus({ type: 'error', message: 'Erro ao iniciar a configuração do 2FA.' });
    } finally {
      setIsEnabling2FA(false);
      setConfirmPasswordValue("");
    }
  };

  const handleVerify2FA = async () => {
    if (!otpCode) return;

    setIsVerifying2FA(true);
    setTwoFactorStatus(null);
    try {
      const { data, error } = await authClient.twoFactor.verifyTotp({
        code: otpCode,
      });

      if (error) {
        setTwoFactorStatus({ type: 'error', message: error.message || 'Código inválido.' });
      } else {
        setTwoFactorStatus({ type: 'success', message: '2FA habilitado com sucesso!' });
        setTwoFactorData(null);
        setOtpCode("");
        setIsQRCodeModalOpen(false);
        
        // Gerar códigos de backup após habilitar
        const { data: backupData } = await authClient.twoFactor.generateBackupCodes({
          password: "",
        });
        if (backupData) {
          setBackupCodes(backupData.backupCodes);
          setShowBackupCodes(true);
        }

        await authClient.getSession();
      }
    } catch (error) {
      console.error("Erro ao verificar 2FA:", error);
      setTwoFactorStatus({ type: 'error', message: 'Erro ao verificar o código.' });
    } finally {
      setIsVerifying2FA(false);
    }
  };

  const handleDisable2FA = async (password: string) => {
    setIsDisabling2FA(true);
    setTwoFactorStatus(null);
    try {
      const { error } = await authClient.twoFactor.disable({
        password
      });

      if (error) {
        setTwoFactorStatus({ type: 'error', message: error.message || 'Erro ao desabilitar 2FA.' });
      } else {
        setTwoFactorStatus({ type: 'success', message: '2FA desabilitado com sucesso!' });
        setIsPasswordModalOpen(false);
        await authClient.getSession();
      }
    } catch (error) {
      console.error("Erro ao desabilitar 2FA:", error);
      setTwoFactorStatus({ type: 'error', message: 'Erro ao desabilitar o 2FA.' });
    } finally {
      setIsDisabling2FA(false);
      setConfirmPasswordValue("");
    }
  };

  const handleGenerateBackupCodes = async (password: string) => {
    try {
      const { data, error } = await authClient.twoFactor.generateBackupCodes({
        password
      });
      if (error) {
        setTwoFactorStatus({ type: 'error', message: error.message || 'Erro ao gerar códigos de backup.' });
      } else if (data) {
        setBackupCodes(data.backupCodes);
        setShowBackupCodes(true);
        setIsPasswordModalOpen(false);
      }
    } catch (error) {
      console.error("Erro ao gerar códigos de backup:", error);
      setTwoFactorStatus({ type: 'error', message: 'Erro ao gerar códigos de backup.' });
    } finally {
      setConfirmPasswordValue("");
    }
  };

  const handleConfirmPassword = () => {
    if (!confirmPasswordValue) return;
    
    if (passwordModalAction === 'enable') {
      handleEnable2FA(confirmPasswordValue);
    } else if (passwordModalAction === 'disable') {
      handleDisable2FA(confirmPasswordValue);
    } else if (passwordModalAction === 'backup') {
      handleGenerateBackupCodes(confirmPasswordValue);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setStatus(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const result = await uploadProfilePicture(formData);
      if (result.success) {
        setStatus({ type: 'success', message: 'Foto de perfil atualizada!' });
        // Recarrega a sessão para atualizar a imagem na UI
        await authClient.getSession();
      } else {
        setStatus({ type: 'error', message: result.error || 'Erro ao fazer upload.' });
      }
    } catch (error) {
      console.error("Erro no upload:", error);
      setStatus({ type: 'error', message: 'Ocorreu um erro ao enviar a imagem.' });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  if (isPending) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <p className="text-muted-foreground">Usuário não encontrado.</p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Meu Perfil</h2>
        <p className="text-muted-foreground">
          Gerencie suas informações pessoais e configurações de conta.
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-[250px_1fr]">
        <aside className="space-y-4">
          <div className="relative group">
            <div className="h-48 w-48 rounded-2xl bg-muted border-2 border-border overflow-hidden mx-auto flex items-center justify-center relative shadow-sm">
              <Avatar className="h-full w-full rounded-none">
                <AvatarImage src={user.image || ""} alt={user.name || "User"} className="object-cover transition-transform duration-300 group-hover:scale-110" />
                <AvatarFallback className="rounded-none text-4xl bg-muted text-muted-foreground">
                  {initials}
                </AvatarFallback>
              </Avatar>
              {isUploading && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10">
                  <Loader2 className="h-8 w-8 animate-spin text-white" />
                </div>
              )}
            </div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />
            <button 
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="absolute bottom-2 right-6 p-2 rounded-full bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Camera size={18} />
            </button>
          </div>
          <div className="text-center md:text-left px-2">
            <h3 className="font-bold text-lg text-foreground">{user.name}</h3>
            <p className="text-sm text-muted-foreground truncate">{user.email}</p>
          </div>
        </aside>

        <Tabs defaultValue="general" className="space-y-6">
          <TabsList className="bg-muted border border-border p-1">
            <TabsTrigger value="general" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              Geral
            </TabsTrigger>
            <TabsTrigger value="security" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              Segurança
            </TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="space-y-6 mt-0">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle>Informações Pessoais</CardTitle>
                <CardDescription className="text-muted-foreground">
                  Atualize seu nome e como outros usuários o verão no sistema.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {status && (
                  <div className={`p-3 rounded-lg flex items-center gap-2 text-sm ${
                    status.type === 'success' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-destructive/10 text-destructive border border-destructive/20'
                  }`}>
                    {status.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                    {status.message}
                  </div>
                )}
                
                <div className="space-y-2">
                  <Label htmlFor="name">Nome completo</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input 
                      id="name" 
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="pl-10 bg-background border-border"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">E-mail</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input 
                      id="email" 
                      value={user.email} 
                      disabled 
                      className="pl-10 bg-muted border-border opacity-50 cursor-not-allowed"
                    />
                  </div>
                  <p className="text-[12px] text-muted-foreground italic">O e-mail não pode ser alterado por aqui.</p>
                </div>
              </CardContent>
              <CardFooter className="border-t border-border pt-6 flex justify-end gap-3">
                <Button 
                  variant="outline" 
                  className="border-border hover:bg-muted"
                  onClick={() => setName(user.name || "")}
                  disabled={isUpdating}
                >
                  Cancelar
                </Button>
                <Button 
                  className="bg-primary hover:bg-primary/90 text-primary-foreground"
                  onClick={handleUpdateProfile}
                  disabled={isUpdating || !name || name === user.name}
                >
                  {isUpdating ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Salvando...
                    </>
                  ) : (
                    "Salvar Alterações"
                  )}
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="security" className="space-y-6 mt-0">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle>Segurança</CardTitle>
                <CardDescription>
                  Atualize sua senha para manter sua conta segura.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {passwordStatus && (
                  <div className={`p-3 rounded-lg flex items-center gap-2 text-sm ${
                    passwordStatus.type === 'success' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-destructive/10 text-destructive border border-destructive/20'
                  }`}>
                    {passwordStatus.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                    {passwordStatus.message}
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="currentPassword">Senha Atual</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input 
                      id="currentPassword" 
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="••••••••"
                      className="pl-10 bg-background border-border"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="newPassword">Nova Senha</Label>
                    <div className="relative">
                      <KeyRound className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input 
                        id="newPassword" 
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="••••••••"
                        className="pl-10 bg-background border-border"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirmar Nova Senha</Label>
                    <div className="relative">
                      <KeyRound className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input 
                        id="confirmPassword" 
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="pl-10 bg-background border-border"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="border-t border-border pt-6 flex justify-end">
                <Button 
                  className="bg-primary hover:bg-primary/90 text-primary-foreground w-full sm:w-auto"
                  onClick={handleChangePassword}
                  disabled={isChangingPassword || !currentPassword || !newPassword || !confirmPassword}
                >
                  {isChangingPassword ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Alterando...
                    </>
                  ) : (
                    "Alterar Senha"
                  )}
                </Button>
              </CardFooter>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Autenticação de Dois Fatores (2FA)
                  {user.twoFactorEnabled ? (
                    <span className="flex items-center gap-1 text-[10px] bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                      <ShieldCheck size={10} /> Ativado
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[10px] bg-muted text-muted-foreground border border-border px-2 py-0.5 rounded-full">
                      <ShieldAlert size={10} /> Desativado
                    </span>
                  )}
                </CardTitle>
                <CardDescription>
                  Adicione uma camada extra de segurança à sua conta usando um aplicativo autenticador.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {twoFactorStatus && (
                  <div className={`p-3 rounded-lg flex items-center gap-2 text-sm ${
                    twoFactorStatus.type === 'success' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-destructive/10 text-destructive border border-destructive/20'
                  }`}>
                    {twoFactorStatus.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                    {twoFactorStatus.message}
                  </div>
                )}

                {showBackupCodes && backupCodes.length > 0 && (
                  <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-lg space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-amber-500 font-medium text-sm flex items-center gap-2">
                        <Lock size={14} /> Códigos de Backup Gerados
                      </h4>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="h-8 text-amber-500 hover:text-amber-400 hover:bg-amber-500/10"
                        onClick={() => {
                          navigator.clipboard.writeText(backupCodes.join('\n'));
                          setTwoFactorStatus({ type: 'success', message: 'Códigos copiados para a área de transferência!' });
                        }}
                      >
                        <Copy size={14} className="mr-2" /> Copiar
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Guarde estes códigos em um lugar seguro. Eles permitem o acesso à sua conta caso você perca o acesso ao seu dispositivo 2FA.
                    </p>
                    <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                      {backupCodes.map((code, index) => (
                        <div key={index} className="bg-muted p-2 rounded border border-border text-center">
                          {code}
                        </div>
                      ))}
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full border-amber-500/20 text-amber-500 hover:bg-amber-500/10"
                      onClick={() => setShowBackupCodes(false)}
                    >
                      Entendi, salvei os códigos
                    </Button>
                  </div>
                )}

                {!user.twoFactorEnabled ? (
                  <div className="flex flex-col items-center justify-center py-4 space-y-4 text-center">
                    <div className="p-4 bg-blue-500/10 rounded-full">
                      <ShieldCheck size={40} className="text-blue-500" />
                    </div>
                    <div className="space-y-1">
                      <p className="font-medium text-slate-200">2FA não está habilitado</p>
                      <p className="text-sm text-slate-400">
                        Habilite a autenticação de dois fatores para proteger sua conta contra acessos não autorizados.
                      </p>
                    </div>
                    
                    <Button 
                      className="bg-blue-600 hover:bg-blue-700"
                      onClick={() => {
                        setPasswordModalAction('enable');
                        setIsPasswordModalOpen(true);
                      }}
                      disabled={isEnabling2FA}
                    >
                      {isEnabling2FA ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Iniciando...
                        </>
                      ) : (
                        "Configurar 2FA"
                      )}
                    </Button>

                    <Dialog open={isQRCodeModalOpen} onOpenChange={setIsQRCodeModalOpen}>
                      <DialogContent className="sm:max-w-md bg-card border-border text-card-foreground">
                        <DialogHeader>
                          <DialogTitle>Configurar Autenticação de Dois Fatores</DialogTitle>
                          <DialogDescription>
                            Escaneie o QR Code abaixo com seu aplicativo autenticador (Google Authenticator, Authy, etc).
                          </DialogDescription>
                        </DialogHeader>
                        
                        {twoFactorData ? (
                          <div className="flex flex-col items-center gap-6 py-4">
                            <div className="bg-white p-4 rounded-xl">
                              <QRCodeSVG value={twoFactorData.qrCode} size={200} />
                            </div>
                            
                            <div className="w-full space-y-4">
                              <div className="space-y-2 text-center">
                                <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Ou insira a chave manualmente</p>
                                <code className="block bg-muted p-3 rounded-lg text-primary font-mono text-sm break-all border border-border">
                                  {twoFactorData.secret}
                                </code>
                              </div>

                              <div className="space-y-2">
                                <Label htmlFor="otp">Código de Verificação</Label>
                                <Input 
                                  id="otp" 
                                  placeholder="000000" 
                                  value={otpCode}
                                  onChange={(e) => setOtpCode(e.target.value)}
                                  className="bg-background border-border text-center text-xl tracking-[0.5em] font-bold h-12"
                                  maxLength={6}
                                />
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="flex h-60 items-center justify-center">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                          </div>
                        )}

                        <DialogFooter>
                          <Button 
                            className="bg-primary hover:bg-primary/90 text-primary-foreground w-full"
                            onClick={handleVerify2FA}
                            disabled={isVerifying2FA || otpCode.length < 6}
                          >
                            {isVerifying2FA ? (
                              <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Verificando...
                              </>
                            ) : (
                              "Habilitar 2FA"
                            )}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-lg flex items-start gap-3">
                      <ShieldCheck className="text-emerald-500 mt-1" size={20} />
                      <div className="space-y-1">
                        <p className="text-sm font-medium text-emerald-500">O 2FA está ativo na sua conta</p>
                        <p className="text-xs text-muted-foreground">
                          Sua conta está mais segura com a proteção adicional de dois fatores.
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                      <Button 
                        variant="outline" 
                        className="border-border hover:bg-muted text-foreground flex-1"
                        onClick={() => {
                          setPasswordModalAction('backup');
                          setIsPasswordModalOpen(true);
                        }}
                      >
                        <RefreshCw size={14} className="mr-2" /> Gerar Novos Códigos de Backup
                      </Button>
                      
                      <Button 
                        variant="destructive" 
                        className="bg-destructive/10 text-destructive border border-destructive/20 hover:bg-destructive/20 flex-1"
                        onClick={() => {
                          setPasswordModalAction('disable');
                          setIsPasswordModalOpen(true);
                        }}
                      >
                        Desativar 2FA
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Modal de Confirmação de Senha */}
      <Dialog open={isPasswordModalOpen} onOpenChange={setIsPasswordModalOpen}>
        <DialogContent className="bg-card border-border text-card-foreground">
          <DialogHeader>
            <DialogTitle>Confirmar Identidade</DialogTitle>
            <DialogDescription>
              Por favor, insira sua senha para prosseguir com esta ação de segurança.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="confirm-pass">Sua Senha</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input 
                  id="confirm-pass" 
                  type="password"
                  value={confirmPasswordValue}
                  onChange={(e) => setConfirmPasswordValue(e.target.value)}
                  placeholder="••••••••"
                  className="pl-10 bg-background border-border"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleConfirmPassword();
                  }}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" className="border-border hover:bg-muted">Cancelar</Button>
            </DialogClose>
            <Button 
              className="bg-primary hover:bg-primary/90 text-primary-foreground" 
              onClick={handleConfirmPassword}
              disabled={!confirmPasswordValue || isEnabling2FA || isDisabling2FA}
            >
              {isEnabling2FA || isDisabling2FA ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processando...
                </>
              ) : (
                "Confirmar"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
