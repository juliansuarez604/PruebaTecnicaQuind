"""
Script de prueba para verificar que la API funciona correctamente
"""
import requests
import json

BASE_URL = "http://localhost:8000"

def print_section(title):
    print("\n" + "="*60)
    print(f"  {title}")
    print("="*60)

def print_response(response):
    print(f"Status Code: {response.status_code}")
    try:
        data = response.json()
        print(f"Response: {json.dumps(data, indent=2, ensure_ascii=False)}")
    except:
        print(f"Response: {response.text}")

def test_api():
    print_section("1. Verificar que el servidor está funcionando")
    try:
        response = requests.get(f"{BASE_URL}/")
        print_response(response)
    except Exception as e:
        print(f"[ERROR] No se pudo conectar al servidor. Esta ejecutandose?")
        print(f"   Asegurate de que el servidor este corriendo en {BASE_URL}")
        return
    
    print_section("2. Crear un paquete nuevo")
    paquete_data = {
        "nombre_destinatario": "María González",
        "direccion": "Calle 100 #15-30, Bogotá"
    }
    response = requests.post(f"{BASE_URL}/paquetes", json=paquete_data)
    print_response(response)
    
    if response.status_code == 201:
        paquete_id = response.json()["id"]
        print(f"\n[OK] Paquete creado con ID: {paquete_id}")
    else:
        print("\n[ERROR] Error al crear el paquete")
        return
    
    print_section("3. Listar todos los paquetes")
    response = requests.get(f"{BASE_URL}/paquetes")
    print_response(response)
    
    print_section("4. Obtener el paquete específico")
    response = requests.get(f"{BASE_URL}/paquetes/{paquete_id}")
    print_response(response)
    
    print_section("5. Cambiar estado a EN_TRANSITO")
    response = requests.put(
        f"{BASE_URL}/paquetes/{paquete_id}/estado",
        json={"estado": "EN_TRANSITO"}
    )
    print_response(response)
    
    if response.status_code == 200:
        print("\n[OK] Estado cambiado correctamente a EN_TRANSITO")
    
    print_section("6. Cambiar estado a ENTREGADO")
    response = requests.put(
        f"{BASE_URL}/paquetes/{paquete_id}/estado",
        json={"estado": "ENTREGADO"}
    )
    print_response(response)
    
    if response.status_code == 200:
        print("\n[OK] Estado cambiado correctamente a ENTREGADO")
    
    print_section("7. Intentar retroceder de ENTREGADO a CREADO (debe fallar)")
    response = requests.put(
        f"{BASE_URL}/paquetes/{paquete_id}/estado",
        json={"estado": "CREADO"}
    )
    print_response(response)
    
    if response.status_code == 400:
        print("\n[OK] Validacion funcionando: No se permite retroceder estados")
    
    print_section("8. Crear otro paquete e intentar saltar estado (debe fallar)")
    paquete_data2 = {
        "nombre_destinatario": "Carlos Ramírez",
        "direccion": "Avenida 68 #45-12, Medellín"
    }
    response = requests.post(f"{BASE_URL}/paquetes", json=paquete_data2)
    paquete_id2 = response.json()["id"]
    print(f"Nuevo paquete creado con ID: {paquete_id2}")
    
    # Intentar saltar de CREADO directamente a ENTREGADO
    response = requests.put(
        f"{BASE_URL}/paquetes/{paquete_id2}/estado",
        json={"estado": "ENTREGADO"}
    )
    print_response(response)
    
    if response.status_code == 400:
        print("\n[OK] Validacion funcionando: No se permite saltar estados")
    
    print_section("RESUMEN FINAL")
    response = requests.get(f"{BASE_URL}/paquetes")
    paquetes = response.json()
    print(f"\nTotal de paquetes en el sistema: {len(paquetes)}")
    for paquete in paquetes:
        print(f"  • ID {paquete['id']}: {paquete['nombre_destinatario']} - Estado: {paquete['estado']}")
    
    print("\n" + "="*60)
    print("  [OK] TODAS LAS PRUEBAS COMPLETADAS")
    print("="*60)

if __name__ == "__main__":
    print("\nIniciando pruebas de la API...")
    print(f"Servidor: {BASE_URL}")
    test_api()

