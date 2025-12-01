// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract Autenticador {
    // Mapeamento: hash do arquivo (bytes32) -> status de registro (bool)
    // O bytes32 é o tipo de dado ideal para armazenar hashes.
    mapping(bytes32 => bool) private registros;

    // Evento para notificar o registro.
    event HashRegistrado(
        bytes32 indexed hash,
        address indexed remetente,
        uint256 timestamp
    );

    /**
     * @notice Registra um hash na blockchain.
     * @param _hash O hash Keccak256 ou SHA256 do arquivo/dado.
     */
    function registrarHash(bytes32 _hash) public {
        // Exige que o hash ainda não esteja registrado, garantindo que não haja duplicatas.
        require(registros[_hash] == false, "Este hash ja esta registrado.");
        
        // Atribui 'true' ao hash, marcando-o como registrado.
        registros[_hash] = true;

        // Emite o evento, registrando a acao e quem a fez.
        emit HashRegistrado(_hash, msg.sender, block.timestamp);
    }

    /**
     * @notice Verifica se um hash ja foi registrado.
     * @param _hash O hash a ser verificado.
     * @return true se registrado, false caso contrario.
     */
    function verificarHash(bytes32 _hash) public view returns (bool) {
        // Funcoes "view" nao custam gas e nao alteram o estado da blockchain.
        return registros[_hash];
    }
}