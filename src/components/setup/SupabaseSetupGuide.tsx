
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Database, ExternalLink, CheckCircle, XCircle } from 'lucide-react';

export const SupabaseSetupGuide = () => {
  const isConnected = (window as any).__supabase_connection_status === 'connected';

  if (isConnected) {
    return null; // Don't show if already connected
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Database className="h-16 w-16 text-blue-600" />
          </div>
          <CardTitle className="text-2xl">Configuración de Base de Datos</CardTitle>
          <CardDescription>
            Para que tu aplicación funcione completamente, necesitas conectar Supabase
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <XCircle className="h-5 w-5 text-yellow-600" />
              <span className="font-semibold text-yellow-800">Estado: Desconectado</span>
            </div>
            <p className="text-yellow-700 text-sm">
              La aplicación está funcionando en modo demo. Los datos no se guardarán permanentemente.
            </p>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900">Pasos para configurar Supabase:</h3>
            
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-semibold">1</span>
                <div>
                  <p className="font-medium">Haz clic en el botón verde "Supabase"</p>
                  <p className="text-sm text-gray-600">Lo encontrarás en la parte superior derecha de la interfaz de Lovable</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-semibold">2</span>
                <div>
                  <p className="font-medium">Crea o conecta un proyecto de Supabase</p>
                  <p className="text-sm text-gray-600">Puedes crear uno nuevo o usar un proyecto existente</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-semibold">3</span>
                <div>
                  <p className="font-medium">La configuración será automática</p>
                  <p className="text-sm text-gray-600">Lovable configurará automáticamente la conexión y creará las tablas necesarias</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-blue-900 mb-2">Funcionalidades que obtendrás:</h4>
            <ul className="space-y-1 text-sm text-blue-800">
              <li className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                Persistencia de datos (las transacciones se guardarán permanentemente)
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                Autenticación de usuarios (registro e inicio de sesión)
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                Seguridad de datos (cada usuario verá solo sus transacciones)
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                Backup y sincronización automática
              </li>
            </ul>
          </div>

          <Button 
            onClick={() => window.location.reload()} 
            className="w-full"
            variant="outline"
          >
            Actualizar página después de configurar
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};
