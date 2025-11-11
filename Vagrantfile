Vagrant.configure("2") do |config|
    config.vm.box = "cloudicio/ubuntu-server"
  
    # Disable the default synced folder
    config.vm.synced_folder ".", "/vagrant", disabled: true

    # Default configuration for all VirtualBox VMs
    config.vm.provider "virtualbox" do |vb|
      vb.cpus = 2
      vb.memory = 2048
      vb.customize ["modifyvm", :id, "--firmware", "efi"]
      vb.customize ["modifyvm", :id, "--graphicscontroller", "vmsvga"]
      vb.customize ["modifyvm", :id, "--audio", "none"]
    end
  
    # ---------- inventory VM ----------
    config.vm.define "inventory" do |inv|
      inv.vm.hostname = "inventory"
      inv.vm.network "public_network",bridge: "en0: Ethernet", ip: "10.0.0.67"
      inv.vm.synced_folder "./srcs/inventory-app", "/opt/inventory-app",
      type: "rsync", rsync__auto: true,
      rsync__exclude: [".env", "node_modules/", "package-lock.json"]
      inv.vm.provider "virtualbox" do |vb|
        vb.name = "mv-inventory1"
        vb.memory = 1024
      end
    end
  
    # ---------- billing VM ----------
    config.vm.define "billing" do |bil|
      bil.vm.hostname = "billing"
      bil.vm.network "public_network", bridge: "en0: Ethernet", ip: "10.0.0.68"
    
      # Port forwarding for RabbitMQ
      bil.vm.network "forwarded_port", guest: 15672, host: 15672, auto_correct: true  # RabbitMQ UI
      bil.vm.network "forwarded_port", guest: 5672,  host: 5672,  auto_correct: true  # AMQP
      bil.vm.synced_folder "./srcs/billing-app", "/opt/billing-app",
                           type: "rsync", rsync__auto: true,
                           rsync__exclude: [".env", "node_modules/", "package-lock.json"]
    
      bil.vm.provider "virtualbox" do |vb|
        vb.name = "mv-billing1"
        vb.memory = 1024
      end
    end
  
    # ---------- gateway VM ----------
    config.vm.define "gateway" do |gw|
      gw.vm.hostname = "gateway"
      gw.vm.network "public_network", bridge: "en0: Ethernet", ip: "10.0.0.69"
      gw.vm.synced_folder "./srcs/api-gateway", "/opt/api-gateway",
      type: "rsync", rsync__auto: true,
      rsync__exclude: [".env", "node_modules/", "package-lock.json"]

      gw.vm.network "forwarded_port", guest: 8080, host: 8080, auto_correct: true
      gw.vm.provider "virtualbox" do |vb|
        vb.name = "mv-gateway1"
      end
    end
  end
  